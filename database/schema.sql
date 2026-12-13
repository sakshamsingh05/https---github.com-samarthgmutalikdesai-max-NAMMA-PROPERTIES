-- ============================================================================
-- NAMMA PROPERTIES - Normalized MySQL 8.0 Relational Database Schema (3NF)
-- ============================================================================
-- Entities: users, locations, properties, amenities, property_amenities,
--           favourites, bookings
-- Includes: Primary/Foreign keys, UNIQUE & CHECK constraints, indexes,
--           and analytical SQL VIEWs.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS namma_properties
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE namma_properties;

-- Drop views and tables in dependency order for clean re-initialization
DROP VIEW IF EXISTS vw_booking_demand_summary;
DROP VIEW IF EXISTS vw_sustainability_adoption;
DROP VIEW IF EXISTS vw_locality_market_insights;
DROP VIEW IF EXISTS vw_property_listings;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS favourites;
DROP TABLE IF EXISTS property_amenities;
DROP TABLE IF EXISTS amenities;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS users;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  role ENUM('tenant', 'owner', 'admin') NOT NULL DEFAULT 'tenant',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. LOCATIONS TABLE (3NF: removes transitive dependency of city/zone/pincode
--    and metro connectivity from properties)
-- ----------------------------------------------------------------------------
CREATE TABLE locations (
  location_id INT AUTO_INCREMENT PRIMARY KEY,
  locality_name VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Bengaluru',
  state VARCHAR(80) NOT NULL DEFAULT 'Karnataka',
  pincode VARCHAR(10) NOT NULL,
  zone ENUM('Central', 'East', 'South', 'North', 'West') NOT NULL,
  nearest_metro_station VARCHAR(100) NULL,
  metro_distance_km DECIMAL(4,2) NULL,
  CONSTRAINT uq_locality_city_pincode UNIQUE (locality_name, city, pincode),
  CONSTRAINT chk_metro_distance CHECK (metro_distance_km IS NULL OR metro_distance_km >= 0)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. PROPERTIES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE properties (
  property_id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  location_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  property_type ENUM('Apartment', 'Independent House', 'Villa', 'Studio', 'PG / Co-living') NOT NULL,
  bhk TINYINT UNSIGNED NOT NULL,
  bathrooms TINYINT UNSIGNED NOT NULL DEFAULT 1,
  area_sqft INT UNSIGNED NOT NULL,
  monthly_rent DECIMAL(10,2) NOT NULL,
  security_deposit DECIMAL(10,2) NOT NULL,
  furnishing ENUM('Unfurnished', 'Semi-Furnished', 'Fully Furnished') NOT NULL,
  available_from DATE NOT NULL,
  status ENUM('Available', 'Rented', 'Maintenance') NOT NULL DEFAULT 'Available',
  is_eco_certified BOOLEAN NOT NULL DEFAULT FALSE,
  image_url VARCHAR(500) NOT NULL,
  gallery_urls JSON NULL,
  address_line VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_properties_owner FOREIGN KEY (owner_id)
    REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_properties_location FOREIGN KEY (location_id)
    REFERENCES locations(location_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_monthly_rent CHECK (monthly_rent > 0),
  CONSTRAINT chk_security_deposit CHECK (security_deposit >= 0),
  CONSTRAINT chk_area_sqft CHECK (area_sqft > 0),
  CONSTRAINT chk_bathrooms CHECK (bathrooms >= 1)
) ENGINE=InnoDB;

CREATE INDEX idx_properties_filter
  ON properties (status, location_id, property_type, furnishing, bhk, monthly_rent);

-- ----------------------------------------------------------------------------
-- 4. AMENITIES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE amenities (
  amenity_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  category ENUM('Comfort', 'Security', 'Sustainability', 'Community') NOT NULL,
  icon_name VARCHAR(50) NOT NULL DEFAULT 'check',
  CONSTRAINT uq_amenities_name UNIQUE (name)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. PROPERTY_AMENITIES JUNCTION TABLE (Resolves M:N between properties & amenities)
-- ----------------------------------------------------------------------------
CREATE TABLE property_amenities (
  property_id INT NOT NULL,
  amenity_id INT NOT NULL,
  PRIMARY KEY (property_id, amenity_id),
  CONSTRAINT fk_pa_property FOREIGN KEY (property_id)
    REFERENCES properties(property_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pa_amenity FOREIGN KEY (amenity_id)
    REFERENCES amenities(amenity_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. FAVOURITES TABLE (User saved properties)
-- ----------------------------------------------------------------------------
CREATE TABLE favourites (
  favourite_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  property_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_property_fav UNIQUE (user_id, property_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id)
    REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fav_property FOREIGN KEY (property_id)
    REFERENCES properties(property_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. BOOKINGS TABLE (Visit & rental booking requests)
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  property_id INT NOT NULL,
  visit_date DATE NOT NULL,
  move_in_date DATE NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Cancelled', 'Completed') NOT NULL DEFAULT 'Pending',
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id)
    REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_property FOREIGN KEY (property_id)
    REFERENCES properties(property_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_booking_dates CHECK (move_in_date >= visit_date)
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_property_status ON bookings (property_id, status);

-- ============================================================================
-- ANALYTICAL & APPLICATION SQL VIEWS
-- ============================================================================

-- View 1: Enriched property listing view joining locations, owners, and counts
CREATE VIEW vw_property_listings AS
SELECT
  p.property_id,
  p.title,
  p.description,
  p.property_type,
  p.bhk,
  p.bathrooms,
  p.area_sqft,
  p.monthly_rent,
  p.security_deposit,
  ROUND(p.monthly_rent / p.area_sqft, 2) AS rent_per_sqft,
  p.furnishing,
  p.available_from,
  p.status,
  p.is_eco_certified,
  p.image_url,
  p.gallery_urls,
  p.address_line,
  p.created_at,
  l.location_id,
  l.locality_name,
  l.city,
  l.state,
  l.pincode,
  l.zone,
  l.nearest_metro_station,
  l.metro_distance_km,
  u.user_id AS owner_id,
  u.full_name AS owner_name,
  u.phone AS owner_phone,
  (SELECT COUNT(*) FROM property_amenities pa WHERE pa.property_id = p.property_id) AS amenity_count,
  (SELECT COUNT(*) FROM favourites f WHERE f.property_id = p.property_id) AS favourite_count,
  (SELECT COUNT(*) FROM bookings b WHERE b.property_id = p.property_id AND b.status IN ('Pending', 'Confirmed')) AS active_booking_count
FROM properties p
INNER JOIN locations l ON p.location_id = l.location_id
INNER JOIN users u ON p.owner_id = u.user_id;

-- View 2: Locality-level rental market insights (Aggregation + GROUP BY)
CREATE VIEW vw_locality_market_insights AS
SELECT
  l.location_id,
  l.locality_name,
  l.zone,
  l.nearest_metro_station,
  l.metro_distance_km,
  COUNT(p.property_id) AS total_listings,
  SUM(CASE WHEN p.status = 'Available' THEN 1 ELSE 0 END) AS available_listings,
  SUM(CASE WHEN p.is_eco_certified = TRUE THEN 1 ELSE 0 END) AS eco_certified_count,
  ROUND(AVG(p.monthly_rent), 0) AS avg_monthly_rent,
  MIN(p.monthly_rent) AS min_monthly_rent,
  MAX(p.monthly_rent) AS max_monthly_rent,
  ROUND(AVG(p.area_sqft), 0) AS avg_area_sqft,
  ROUND(AVG(p.monthly_rent / p.area_sqft), 2) AS avg_rent_per_sqft
FROM locations l
LEFT JOIN properties p ON l.location_id = p.location_id
GROUP BY
  l.location_id,
  l.locality_name,
  l.zone,
  l.nearest_metro_station,
  l.metro_distance_km;

-- View 3: Sustainability & green amenity adoption across rental inventory
CREATE VIEW vw_sustainability_adoption AS
SELECT
  a.amenity_id,
  a.name AS amenity_name,
  a.category,
  COUNT(pa.property_id) AS property_count,
  ROUND(
    (COUNT(pa.property_id) * 100.0) / NULLIF((SELECT COUNT(*) FROM properties), 0),
    1
  ) AS adoption_percentage,
  ROUND(AVG(p.monthly_rent), 0) AS avg_rent_with_amenity
FROM amenities a
LEFT JOIN property_amenities pa ON a.amenity_id = pa.amenity_id
LEFT JOIN properties p ON pa.property_id = p.property_id
GROUP BY a.amenity_id, a.name, a.category;

-- View 4: Booking demand summary by property type and zone
CREATE VIEW vw_booking_demand_summary AS
SELECT
  p.property_type,
  l.zone,
  COUNT(b.booking_id) AS total_bookings,
  SUM(CASE WHEN b.status = 'Confirmed' THEN 1 ELSE 0 END) AS confirmed_bookings,
  SUM(CASE WHEN b.status = 'Pending' THEN 1 ELSE 0 END) AS pending_bookings,
  ROUND(AVG(p.monthly_rent), 0) AS avg_requested_rent
FROM bookings b
INNER JOIN properties p ON b.property_id = p.property_id
INNER JOIN locations l ON p.location_id = l.location_id
GROUP BY p.property_type, l.zone;
