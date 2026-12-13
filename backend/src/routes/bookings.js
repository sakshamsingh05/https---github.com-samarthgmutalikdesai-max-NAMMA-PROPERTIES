const express = require('express');
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/bookings - User sees own bookings; Admin sees all bookings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const sql = `
      SELECT
        b.booking_id,
        b.user_id,
        b.property_id,
        b.visit_date,
        b.move_in_date,
        b.status,
        b.notes,
        b.created_at,
        p.title AS property_title,
        p.monthly_rent,
        p.property_type,
        p.bhk,
        p.image_url,
        l.locality_name,
        u.full_name AS tenant_name,
        u.email AS tenant_email,
        u.phone AS tenant_phone
      FROM bookings b
      INNER JOIN properties p ON b.property_id = p.property_id
      INNER JOIN locations l ON p.location_id = l.location_id
      INNER JOIN users u ON b.user_id = u.user_id
      ${isAdmin ? '' : 'WHERE b.user_id = ?'}
      ORDER BY b.created_at DESC
    `;

    const [rows] = await pool.query(sql, isAdmin ? [] : [req.user.user_id]);
    return res.json({ bookings: rows });
  } catch (err) {
    console.error('Fetch bookings error:', err);
    return res.status(500).json({ error: 'Failed to load bookings' });
  }
});

// POST /api/bookings - Create a visit / rental booking request
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { property_id, visit_date, move_in_date, notes } = req.body;
    if (!property_id || !visit_date || !move_in_date) {
      return res.status(400).json({ error: 'Property, visit date, and move-in date are required' });
    }
    if (move_in_date < visit_date) {
      return res.status(400).json({ error: 'Move-in date must be on or after the visit date' });
    }

    const [propRows] = await pool.query('SELECT property_id, status FROM properties WHERE property_id = ?', [
      Number(property_id)
    ]);
    if (propRows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const [result] = await pool.query(
      'INSERT INTO bookings (user_id, property_id, visit_date, move_in_date, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.user_id, Number(property_id), visit_date, move_in_date, 'Pending', notes || null]
    );

    return res.status(201).json({
      booking_id: result.insertId,
      message: 'Visit & booking request submitted successfully'
    });
  } catch (err) {
    console.error('Create booking error:', err);
    return res.status(500).json({ error: 'Failed to create booking' });
  }
});

// PATCH /api/bookings/:id/status - Admin updates status or tenant cancels own booking
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status' });
    }

    const [rows] = await pool.query('SELECT booking_id, user_id FROM bookings WHERE booking_id = ?', [bookingId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const isOwner = rows[0].user_id === req.user.user_id;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !(isOwner && status === 'Cancelled')) {
      return res.status(403).json({ error: 'Not authorized to perform this status change' });
    }

    await pool.query('UPDATE bookings SET status = ? WHERE booking_id = ?', [status, bookingId]);
    return res.json({ message: `Booking status updated to ${status}` });
  } catch (err) {
    console.error('Update booking status error:', err);
    return res.status(500).json({ error: 'Failed to update booking status' });
  }
});

module.exports = router;
