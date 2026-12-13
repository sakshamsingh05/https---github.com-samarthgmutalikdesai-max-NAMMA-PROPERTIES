const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

// GET /api/analytics/overview
// Executes SQL Views, JOINs, GROUP BY/HAVING, Subqueries, and Sustainability Insights
router.get('/overview', async (_req, res) => {
  try {
    const [[kpis]] = await pool.query(`
      SELECT
        COUNT(*) AS total_properties,
        SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) AS available_properties,
        SUM(CASE WHEN is_eco_certified = TRUE THEN 1 ELSE 0 END) AS eco_certified_properties,
        ROUND(AVG(monthly_rent), 0) AS avg_monthly_rent,
        ROUND(AVG(monthly_rent / area_sqft), 2) AS avg_rent_per_sqft,
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COUNT(*) FROM favourites) AS total_favourites,
        (SELECT COUNT(*) FROM users) AS total_users
      FROM properties
    `);

    const [localityInsights] = await pool.query(`
      SELECT *
      FROM vw_locality_market_insights
      WHERE total_listings > 0
      ORDER BY avg_monthly_rent DESC
    `);

    const [sustainabilityAdoption] = await pool.query(`
      SELECT *
      FROM vw_sustainability_adoption
      WHERE category = 'Sustainability'
      ORDER BY adoption_percentage DESC
    `);

    const [transitEcoTiers] = await pool.query(`
      SELECT
        CASE
          WHEN p.is_eco_certified = TRUE AND l.metro_distance_km <= 1.5 THEN 'Eco-Certified + Near Metro (<=1.5km)'
          WHEN p.is_eco_certified = TRUE THEN 'Eco-Certified Only'
          WHEN l.metro_distance_km <= 1.5 THEN 'Near Metro Only (<=1.5km)'
          ELSE 'Standard Listing'
        END AS tier_name,
        COUNT(p.property_id) AS property_count,
        ROUND(AVG(p.monthly_rent), 0) AS avg_rent,
        ROUND(AVG(l.metro_distance_km), 2) AS avg_metro_km
      FROM properties p
      INNER JOIN locations l ON p.location_id = l.location_id
      GROUP BY tier_name
      ORDER BY property_count DESC
    `);

    // Correlated Subquery: Properties priced below their locality average
    const [belowAvgDeals] = await pool.query(`
      SELECT
        p.property_id,
        p.title,
        l.locality_name,
        p.bhk,
        p.monthly_rent,
        (SELECT ROUND(AVG(p2.monthly_rent), 0)
         FROM properties p2
         WHERE p2.location_id = p.location_id) AS locality_avg_rent,
        ROUND(
          (SELECT AVG(p2.monthly_rent) FROM properties p2 WHERE p2.location_id = p.location_id) - p.monthly_rent,
          0
        ) AS savings_amount
      FROM properties p
      INNER JOIN locations l ON p.location_id = l.location_id
      WHERE p.status = 'Available'
        AND p.monthly_rent < (
          SELECT AVG(p2.monthly_rent)
          FROM properties p2
          WHERE p2.location_id = p.location_id
        )
      ORDER BY savings_amount DESC
      LIMIT 6
    `);

    // GROUP BY + HAVING: Most demanded property types
    const [bookingDemand] = await pool.query(`
      SELECT * FROM vw_booking_demand_summary
      ORDER BY total_bookings DESC
    `);

    // Furnishing & BHK Matrix
    const [bhkMatrix] = await pool.query(`
      SELECT
        bhk,
        furnishing,
        COUNT(*) AS units,
        ROUND(AVG(monthly_rent), 0) AS avg_rent
      FROM properties
      GROUP BY bhk, furnishing
      HAVING COUNT(*) >= 1
      ORDER BY bhk ASC, avg_rent DESC
    `);

    return res.json({
      kpis,
      localityInsights,
      sustainabilityAdoption,
      transitEcoTiers,
      belowAvgDeals,
      bookingDemand,
      bhkMatrix
    });
  } catch (err) {
    console.error('Analytics overview error:', err);
    return res.status(500).json({ error: 'Failed to compute database analytics' });
  }
});

module.exports = router;
