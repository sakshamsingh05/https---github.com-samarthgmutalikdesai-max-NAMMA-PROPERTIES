const express = require('express');
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/favourites - List current user's saved properties via JOIN
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         v.*,
         f.favourite_id,
         f.created_at AS favourited_at,
         1 AS is_favourited
       FROM favourites f
       INNER JOIN vw_property_listings v ON f.property_id = v.property_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [req.user.user_id]
    );
    return res.json({ favourites: rows });
  } catch (err) {
    console.error('Fetch favourites error:', err);
    return res.status(500).json({ error: 'Failed to load favourites' });
  }
});

// POST /api/favourites/:propertyId - Toggle favourite for current user
router.post('/:propertyId', authenticateToken, async (req, res) => {
  try {
    const propertyId = Number(req.params.propertyId);
    const userId = req.user.user_id;

    const [existing] = await pool.query(
      'SELECT favourite_id FROM favourites WHERE user_id = ? AND property_id = ?',
      [userId, propertyId]
    );

    if (existing.length > 0) {
      await pool.query('DELETE FROM favourites WHERE favourite_id = ?', [existing[0].favourite_id]);
      return res.json({ is_favourited: false, message: 'Removed from favourites' });
    }

    await pool.query('INSERT INTO favourites (user_id, property_id) VALUES (?, ?)', [userId, propertyId]);
    return res.status(201).json({ is_favourited: true, message: 'Added to favourites' });
  } catch (err) {
    console.error('Toggle favourite error:', err);
    return res.status(500).json({ error: 'Failed to update favourite' });
  }
});

// DELETE /api/favourites/:propertyId
router.delete('/:propertyId', authenticateToken, async (req, res) => {
  try {
    const propertyId = Number(req.params.propertyId);
    await pool.query('DELETE FROM favourites WHERE user_id = ? AND property_id = ?', [
      req.user.user_id,
      propertyId
    ]);
    return res.json({ is_favourited: false, message: 'Removed from favourites' });
  } catch (err) {
    console.error('Remove favourite error:', err);
    return res.status(500).json({ error: 'Failed to remove favourite' });
  }
});

module.exports = router;
