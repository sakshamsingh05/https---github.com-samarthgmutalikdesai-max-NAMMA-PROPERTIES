const express = require('express');
const pool = require('../db/pool');
const { authenticateToken, optionalAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/properties/meta - Filter options (locations & amenities)
router.get('/meta', async (_req, res) => {
  try {
    const [locations] = await pool.query(
      'SELECT location_id, locality_name, city, pincode, zone, nearest_metro_station, metro_distance_km FROM locations ORDER BY locality_name ASC'
    );
    const [amenities] = await pool.query(
      'SELECT amenity_id, name, category, icon_name FROM amenities ORDER BY category ASC, name ASC'
    );
    return res.json({ locations, amenities });
  } catch (err) {
    console.error('Meta fetch error:', err);
    return res.status(500).json({ error: 'Failed to load property metadata' });
  }
});

// GET /api/properties - Filtered, searched, sorted listings from MySQL
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      search,
      location_id,
      locality,
      minPrice,
      maxPrice,
      bhk,
      propertyType,
      furnishing,
      ecoOnly,
      status,
      sort
    } = req.query;

    const conditions = [];
    const params = [];

    if (status && status !== 'All') {
      conditions.push('v.status = ?');
      params.push(status);
    } else if (!status) {
      // Default to showing all or available? Let's show all except Maintenance unless filtered, or all for admin
      conditions.push("v.status IN ('Available', 'Rented')");
    }

    if (search && search.trim()) {
      const like = `%${search.trim()}%`;
      conditions.push('(v.title LIKE ? OR v.locality_name LIKE ? OR v.address_line LIKE ? OR v.description LIKE ?)');
      params.push(like, like, like, like);
    }

    if (location_id) {
      conditions.push('v.location_id = ?');
      params.push(Number(location_id));
    }

    if (locality && locality !== 'All') {
      conditions.push('v.locality_name = ?');
      params.push(locality);
    }

    if (minPrice !== undefined && minPrice !== '') {
      conditions.push('v.monthly_rent >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      conditions.push('v.monthly_rent <= ?');
      params.push(Number(maxPrice));
    }

    if (bhk !== undefined && bhk !== '' && bhk !== 'All') {
      if (bhk === '4+') {
        conditions.push('v.bhk >= 4');
      } else {
        conditions.push('v.bhk = ?');
        params.push(Number(bhk));
      }
    }

    if (propertyType && propertyType !== 'All') {
      conditions.push('v.property_type = ?');
      params.push(propertyType);
    }

    if (furnishing && furnishing !== 'All') {
      conditions.push('v.furnishing = ?');
      params.push(furnishing);
    }

    if (ecoOnly === 'true' || ecoOnly === '1') {
      conditions.push('v.is_eco_certified = TRUE');
    }

    let orderBy = 'v.created_at DESC';
    switch (sort) {
      case 'rent_asc':
        orderBy = 'v.monthly_rent ASC';
        break;
      case 'rent_desc':
        orderBy = 'v.monthly_rent DESC';
        break;
      case 'area_desc':
        orderBy = 'v.area_sqft DESC';
        break;
      case 'metro_asc':
        orderBy = 'v.metro_distance_km ASC';
        break;
      default:
        orderBy = 'v.created_at DESC';
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const userId = req.user ? req.user.user_id : 0;

    const sql = `
      SELECT
        v.*,
        CASE WHEN fav.favourite_id IS NOT NULL THEN 1 ELSE 0 END AS is_favourited,
        GROUP_CONCAT(a.name ORDER BY a.name SEPARATOR '||') AS amenity_names
      FROM vw_property_listings v
      LEFT JOIN favourites fav
        ON fav.property_id = v.property_id AND fav.user_id = ?
      LEFT JOIN property_amenities pa
        ON pa.property_id = v.property_id
      LEFT JOIN amenities a
        ON a.amenity_id = pa.amenity_id
      ${whereClause}
      GROUP BY v.property_id, fav.favourite_id
      ORDER BY ${orderBy}
    `;

    const [rows] = await pool.query(sql, [userId, ...params]);
    const properties = rows.map((row) => ({
      ...row,
      is_favourited: Boolean(row.is_favourited),
      amenities: row.amenity_names ? row.amenity_names.split('||') : []
    }));

    return res.json({ properties, total: properties.length });
  } catch (err) {
    console.error('Fetch properties error:', err);
    return res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

// GET /api/properties/:id - Detailed property view with amenities & locality stats
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const propertyId = Number(req.params.id);
    const userId = req.user ? req.user.user_id : 0;

    const [rows] = await pool.query(
      `SELECT
         v.*,
         CASE WHEN fav.favourite_id IS NOT NULL THEN 1 ELSE 0 END AS is_favourited
       FROM vw_property_listings v
       LEFT JOIN favourites fav
         ON fav.property_id = v.property_id AND fav.user_id = ?
       WHERE v.property_id = ?`,
      [userId, propertyId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const [amenities] = await pool.query(
      `SELECT a.amenity_id, a.name, a.category, a.icon_name
       FROM property_amenities pa
       INNER JOIN amenities a ON pa.amenity_id = a.amenity_id
       WHERE pa.property_id = ?
       ORDER BY a.category ASC, a.name ASC`,
      [propertyId]
    );

    const [localityInsight] = await pool.query(
      'SELECT avg_monthly_rent, avg_rent_per_sqft, total_listings FROM vw_locality_market_insights WHERE location_id = ?',
      [rows[0].location_id]
    );

    const property = {
      ...rows[0],
      is_favourited: Boolean(rows[0].is_favourited),
      amenities,
      locality_benchmark: localityInsight[0] || null
    };

    return res.json({ property });
  } catch (err) {
    console.error('Fetch property detail error:', err);
    return res.status(500).json({ error: 'Failed to fetch property details' });
  }
});

// POST /api/properties - Admin creates a new property + amenities (Transactional)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      location_id,
      title,
      description,
      property_type,
      bhk,
      bathrooms,
      area_sqft,
      monthly_rent,
      security_deposit,
      furnishing,
      available_from,
      status,
      is_eco_certified,
      image_url,
      gallery_urls,
      address_line,
      amenity_ids
    } = req.body;

    if (!location_id || !title || !description || !property_type || bhk === undefined || !area_sqft || !monthly_rent || !furnishing || !available_from || !image_url || !address_line) {
      return res.status(400).json({ error: 'Missing required property fields' });
    }

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO properties (
         owner_id, location_id, title, description, property_type, bhk, bathrooms,
         area_sqft, monthly_rent, security_deposit, furnishing, available_from,
         status, is_eco_certified, image_url, gallery_urls, address_line
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.user_id,
        Number(location_id),
        title.trim(),
        description.trim(),
        property_type,
        Number(bhk),
        Number(bathrooms || 1),
        Number(area_sqft),
        Number(monthly_rent),
        Number(security_deposit || 0),
        furnishing,
        available_from,
        status || 'Available',
        Boolean(is_eco_certified),
        image_url.trim(),
        gallery_urls ? JSON.stringify(gallery_urls) : null,
        address_line.trim()
      ]
    );

    const newPropertyId = result.insertId;

    if (Array.isArray(amenity_ids) && amenity_ids.length > 0) {
      const values = amenity_ids.map((aid) => [newPropertyId, Number(aid)]);
      await conn.query('INSERT INTO property_amenities (property_id, amenity_id) VALUES ?', [values]);
    }

    await conn.commit();
    return res.status(201).json({ property_id: newPropertyId, message: 'Property created successfully' });
  } catch (err) {
    await conn.rollback();
    console.error('Create property error:', err);
    return res.status(500).json({ error: 'Failed to create property' });
  } finally {
    conn.release();
  }
});

// PUT /api/properties/:id - Admin updates property + amenities (Transactional)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const propertyId = Number(req.params.id);
    const {
      location_id,
      title,
      description,
      property_type,
      bhk,
      bathrooms,
      area_sqft,
      monthly_rent,
      security_deposit,
      furnishing,
      available_from,
      status,
      is_eco_certified,
      image_url,
      gallery_urls,
      address_line,
      amenity_ids
    } = req.body;

    const [existing] = await conn.query('SELECT property_id FROM properties WHERE property_id = ?', [propertyId]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    await conn.beginTransaction();

    await conn.query(
      `UPDATE properties SET
         location_id = ?,
         title = ?,
         description = ?,
         property_type = ?,
         bhk = ?,
         bathrooms = ?,
         area_sqft = ?,
         monthly_rent = ?,
         security_deposit = ?,
         furnishing = ?,
         available_from = ?,
         status = ?,
         is_eco_certified = ?,
         image_url = ?,
         gallery_urls = ?,
         address_line = ?
       WHERE property_id = ?`,
      [
        Number(location_id),
        title.trim(),
        description.trim(),
        property_type,
        Number(bhk),
        Number(bathrooms || 1),
        Number(area_sqft),
        Number(monthly_rent),
        Number(security_deposit || 0),
        furnishing,
        available_from,
        status || 'Available',
        Boolean(is_eco_certified),
        image_url.trim(),
        gallery_urls ? JSON.stringify(gallery_urls) : null,
        address_line.trim(),
        propertyId
      ]
    );

    if (Array.isArray(amenity_ids)) {
      await conn.query('DELETE FROM property_amenities WHERE property_id = ?', [propertyId]);
      if (amenity_ids.length > 0) {
        const values = amenity_ids.map((aid) => [propertyId, Number(aid)]);
        await conn.query('INSERT INTO property_amenities (property_id, amenity_id) VALUES ?', [values]);
      }
    }

    await conn.commit();
    return res.json({ message: 'Property updated successfully' });
  } catch (err) {
    await conn.rollback();
    console.error('Update property error:', err);
    return res.status(500).json({ error: 'Failed to update property' });
  } finally {
    conn.release();
  }
});

// DELETE /api/properties/:id - Admin deletes property
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const propertyId = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM properties WHERE property_id = ?', [propertyId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    return res.json({ message: 'Property deleted successfully' });
  } catch (err) {
    console.error('Delete property error:', err);
    return res.status(500).json({ error: 'Failed to delete property' });
  }
});

module.exports = router;
