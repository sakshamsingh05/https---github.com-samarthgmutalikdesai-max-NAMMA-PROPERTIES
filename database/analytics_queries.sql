-- ============================================================================
-- NAMMA PROPERTIES - Analytical & DBMS Showcase SQL Queries
-- ============================================================================
-- Demonstrates: Multi-table JOINs, Subqueries, GROUP BY / HAVING,
--               Aggregate functions, CASE expressions, and Views.
-- ============================================================================

USE namma_properties;

-- 1. Locality Affordability & Supply Analysis (JOIN + GROUP BY + HAVING)
-- Finds localities with at least 1 listing, showing average rent, rent/sqft,
-- and eco-certified ratio.
SELECT
  l.locality_name,
  l.zone,
  l.nearest_metro_station,
  l.metro_distance_km,
  COUNT(p.property_id) AS listing_count,
  ROUND(AVG(p.monthly_rent), 0) AS avg_rent,
  MIN(p.monthly_rent) AS min_rent,
  MAX(p.monthly_rent) AS max_rent,
  ROUND(AVG(p.monthly_rent / p.area_sqft), 2) AS avg_rent_per_sqft
FROM locations l
INNER JOIN properties p ON l.location_id = p.location_id
GROUP BY l.location_id, l.locality_name, l.zone, l.nearest_metro_station, l.metro_distance_km
HAVING COUNT(p.property_id) >= 1
ORDER BY avg_rent DESC;

-- 2. Properties Priced Below Their Locality Average (Correlated Subquery)
-- Helps budget-conscious tenants identify value-for-money homes.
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
  ) AS savings_vs_locality_avg
FROM properties p
INNER JOIN locations l ON p.location_id = l.location_id
WHERE p.status = 'Available'
  AND p.monthly_rent < (
    SELECT AVG(p2.monthly_rent)
    FROM properties p2
    WHERE p2.location_id = p.location_id
  )
ORDER BY savings_vs_locality_avg DESC;

-- 3. Sustainability & Transit-Oriented Housing Insights (Societal Impact)
-- Compares Eco-Certified & Metro-Near (<= 1.5 km) properties vs others.
SELECT
  CASE
    WHEN p.is_eco_certified = TRUE AND l.metro_distance_km <= 1.5 THEN 'Eco + Metro Accessible (<=1.5km)'
    WHEN p.is_eco_certified = TRUE THEN 'Eco-Certified Only'
    WHEN l.metro_distance_km <= 1.5 THEN 'Metro Accessible Only (<=1.5km)'
    ELSE 'Standard Listing'
  END AS sustainability_tier,
  COUNT(p.property_id) AS property_count,
  ROUND(AVG(p.monthly_rent), 0) AS avg_monthly_rent,
  ROUND(AVG(l.metro_distance_km), 2) AS avg_metro_distance_km
FROM properties p
INNER JOIN locations l ON p.location_id = l.location_id
GROUP BY sustainability_tier
ORDER BY avg_monthly_rent DESC;

-- 4. Most Popular Properties by Favourites & Booking Demand (Multi-table LEFT JOIN + GROUP BY)
SELECT
  p.property_id,
  p.title,
  l.locality_name,
  p.property_type,
  p.monthly_rent,
  COUNT(DISTINCT f.favourite_id) AS total_favourites,
  COUNT(DISTINCT b.booking_id) AS total_bookings
FROM properties p
INNER JOIN locations l ON p.location_id = l.location_id
LEFT JOIN favourites f ON p.property_id = f.property_id
LEFT JOIN bookings b ON p.property_id = b.property_id
GROUP BY p.property_id, p.title, l.locality_name, p.property_type, p.monthly_rent
HAVING COUNT(DISTINCT f.favourite_id) > 0 OR COUNT(DISTINCT b.booking_id) > 0
ORDER BY total_bookings DESC, total_favourites DESC
LIMIT 10;

-- 5. Furnishing & BHK Price Matrix (GROUP BY multiple dimensions)
SELECT
  p.bhk,
  p.furnishing,
  COUNT(*) AS units,
  ROUND(AVG(p.monthly_rent), 0) AS avg_rent,
  ROUND(AVG(p.security_deposit), 0) AS avg_deposit
FROM properties p
GROUP BY p.bhk, p.furnishing
ORDER BY p.bhk ASC, avg_rent DESC;

-- 6. Top Green / Sustainability Amenities Adopted (Querying SQL View)
SELECT *
FROM vw_sustainability_adoption
WHERE category = 'Sustainability'
ORDER BY adoption_percentage DESC;
