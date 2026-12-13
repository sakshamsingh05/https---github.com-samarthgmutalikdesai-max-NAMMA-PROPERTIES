-- ============================================================================
-- NAMMA PROPERTIES - Sample Seed Data (Bengaluru Rental Market)
-- ============================================================================
-- Demo Password for all seeded accounts: Password@123
-- ============================================================================

USE namma_properties;

-- 1. USERS (bcrypt hash for 'Password@123')
INSERT INTO users (user_id, full_name, email, password_hash, phone, role) VALUES
(1, 'Aarav Sharma', 'admin@nammaproperties.in', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1zC1s5Q6W9k6yJ4R4k3m3v2X6q3G', '+91 98450 11223', 'admin'),
(2, 'Priya Nair', 'priya.owner@nammaproperties.in', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1zC1s5Q6W9k6yJ4R4k3m3v2X6q3G', '+91 98451 22334', 'owner'),
(3, 'Rohan Kulkarni', 'rohan.owner@nammaproperties.in', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1zC1s5Q6W9k6yJ4R4k3m3v2X6q3G', '+91 98452 33445', 'owner'),
(4, 'Ananya Rao', 'ananya@example.com', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1zC1s5Q6W9k6yJ4R4k3m3v2X6q3G', '+91 98453 44556', 'tenant'),
(5, 'Karthik Gowda', 'karthik@example.com', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1zC1s5Q6W9k6yJ4R4k3m3v2X6q3G', '+91 98454 55667', 'tenant');

-- 2. LOCATIONS
INSERT INTO locations (location_id, locality_name, city, state, pincode, zone, nearest_metro_station, metro_distance_km) VALUES
(1, 'Indiranagar', 'Bengaluru', 'Karnataka', '560038', 'East', 'Indiranagar Metro', 0.45),
(2, 'Koramangala', 'Bengaluru', 'Karnataka', '560034', 'South', 'Trinity Metro', 3.20),
(3, 'Whitefield', 'Bengaluru', 'Karnataka', '560066', 'East', 'Whitefield (Kadugodi) Metro', 1.10),
(4, 'HSR Layout', 'Bengaluru', 'Karnataka', '560102', 'South', 'Silk Board Metro', 2.40),
(5, 'Jayanagar', 'Bengaluru', 'Karnataka', '560041', 'South', 'Jayanagar Metro', 0.60),
(6, 'Malleswaram', 'Bengaluru', 'Karnataka', '560003', 'West', 'Mantri Square Sampige Road', 0.85),
(7, 'Hebbal', 'Bengaluru', 'Karnataka', '560024', 'North', 'Yeshwanthpur Metro', 5.40),
(8, 'Electronic City', 'Bengaluru', 'Karnataka', '560100', 'South', 'Electronic City Metro', 0.90);

-- 3. AMENITIES
INSERT INTO amenities (amenity_id, name, category, icon_name) VALUES
(1, 'High-Speed Wi-Fi', 'Comfort', 'wifi'),
(2, 'Covered Car Parking', 'Comfort', 'car'),
(3, 'Power Backup', 'Comfort', 'zap'),
(4, 'Modular Kitchen', 'Comfort', 'utensils'),
(5, '24/7 CCTV & Security', 'Security', 'shield'),
(6, 'Biometric Access', 'Security', 'lock'),
(7, 'Solar Water Heater', 'Sustainability', 'sun'),
(8, 'Rainwater Harvesting', 'Sustainability', 'droplets'),
(9, 'EV Charging Point', 'Sustainability', 'battery-charging'),
(10, 'Waste Composting', 'Sustainability', 'leaf'),
(11, 'Rooftop Solar Power', 'Sustainability', 'sprout'),
(12, 'Fitness Center', 'Community', 'dumbbell'),
(13, 'Landscaped Garden', 'Community', 'trees'),
(14, 'Co-working Lounge', 'Community', 'laptop');

-- 4. PROPERTIES
INSERT INTO properties (
  property_id, owner_id, location_id, title, description, property_type,
  bhk, bathrooms, area_sqft, monthly_rent, security_deposit, furnishing,
  available_from, status, is_eco_certified, image_url, gallery_urls, address_line
) VALUES
(1, 2, 1, 'Verdant Canopy 3BHK Residence',
 'Sun-drenched 3BHK corner apartment on 12th Main Indiranagar featuring cross-ventilation, teakwood finishes, and a lush private balcony overlooking avenue trees. Just 450m from Indiranagar Metro.',
 'Apartment', 3, 3, 1780, 62000.00, 250000.00, 'Semi-Furnished', '2026-12-20', 'Available', TRUE,
 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'),
 '12th Main Road, HAL 2nd Stage, Indiranagar'),

(2, 3, 2, 'The Banyan Courtyard Villa',
 'Architect-designed 4BHK eco-villa in Koramangala 4th Block with private courtyard, rainwater harvesting pit, EV charger, and double-height living room.',
 'Villa', 4, 4, 2950, 98000.00, 400000.00, 'Fully Furnished', '2027-01-01', 'Available', TRUE,
 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80'),
 '4th Block, 80 Feet Road, Koramangala'),

(3, 2, 3, 'Emerald Crest 2BHK Smart Flat',
 'Modern 2BHK apartment near ITPL Whitefield with smart energy metering, solar water heating, and dedicated co-working lounge for hybrid tech professionals.',
 'Apartment', 2, 2, 1220, 34000.00, 140000.00, 'Fully Furnished', '2026-12-15', 'Available', TRUE,
 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80'),
 'ITPL Main Road, Brookefield, Whitefield'),

(4, 3, 4, 'HSR Gardenia 2BHK Home',
 'Peaceful 2BHK flat in HSR Sector 2 close to Agara Lake walking trail. Bright interiors, modular kitchen, and covered parking.',
 'Apartment', 2, 2, 1150, 32000.00, 120000.00, 'Semi-Furnished', '2026-12-18', 'Available', FALSE,
 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80'),
 '27th Main Road, Sector 2, HSR Layout'),

(5, 2, 5, 'Heritage Palm 3BHK Independent House',
 'Classic yet renovated 3BHK independent house in Jayanagar 4th Block with terracotta sit-out, solar rooftop, and 600m walk to Jayanagar Metro.',
 'Independent House', 3, 3, 2100, 54000.00, 220000.00, 'Semi-Furnished', '2027-01-05', 'Available', TRUE,
 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80'),
 '11th Main, 4th Block, Jayanagar'),

(6, 3, 6, 'Sankey Breeze 2BHK Classic',
 'Quiet tree-lined street in Malleswaram near Sankey Tank. Ideal for families seeking heritage charm with modern security and metro connectivity.',
 'Apartment', 2, 2, 1300, 36000.00, 150000.00, 'Unfurnished', '2026-12-22', 'Available', FALSE,
 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80'),
 '15th Cross, Margosa Road, Malleswaram'),

(7, 2, 1, 'Indiranagar Minimalist Studio Loft',
 'Compact, thoughtfully designed 1RK studio loft for solo founders and creatives. Includes high-speed fiber, ergonomic desk, and rooftop garden access.',
 'Studio', 0, 1, 560, 24000.00, 75000.00, 'Fully Furnished', '2026-12-14', 'Available', TRUE,
 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1554995619-c88d1440e8b4?auto=format&fit=crop&w=1200&q=80'),
 '100 Feet Road, Indiranagar'),

(8, 3, 8, 'E-City GreenPods Co-Living Suite',
 'Affordable, sustainable co-living private room in Electronic City Phase 1 with EV two-wheeler charging, community kitchen, and metro shuttle.',
 'PG / Co-living', 1, 1, 420, 14500.00, 30000.00, 'Fully Furnished', '2026-12-14', 'Available', TRUE,
 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80'),
 'Neeladri Nagar, Electronic City Phase 1'),

(9, 2, 7, 'Hebbal Lakeview 3BHK Skyhome',
 'High-floor 3BHK overlooking Hebbal Lake with infinity clubhouse access, rainwater harvesting, and quick airport expressway connectivity.',
 'Apartment', 3, 3, 1850, 48000.00, 200000.00, 'Semi-Furnished', '2027-01-10', 'Available', TRUE,
 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80'),
 'Bellary Road, Hebbal'),

(10, 3, 3, 'Whitefield Oakwood 1BHK Starter',
 'Bright 1BHK apartment ideal for young professionals in Whitefield. Easy commute to EPIP Zone and Kadugodi Metro.',
 'Apartment', 1, 1, 740, 21000.00, 80000.00, 'Semi-Furnished', '2026-12-25', 'Available', FALSE,
 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1560185008-b033106af5c3?auto=format&fit=crop&w=1200&q=80'),
 'Hagadur Main Road, Whitefield'),

(11, 2, 2, 'Koramangala Leafy 2BHK Terrace',
 '2BHK top-floor residence with a 400 sq.ft terrace garden, composting bin setup, and solar water heater in Koramangala 6th Block.',
 'Apartment', 2, 2, 1280, 41000.00, 160000.00, 'Fully Furnished', '2026-12-28', 'Available', TRUE,
 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80'),
 '6th Block, Koramangala'),

(12, 3, 4, 'HSR Serene 1BHK Budget Flat',
 'Clean, airy 1BHK unfurnished home in HSR Sector 1 with 24/7 power backup and security.',
 'Apartment', 1, 1, 680, 18500.00, 70000.00, 'Unfurnished', '2026-12-16', 'Rented', FALSE,
 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1200&q=80',
 JSON_ARRAY('https://images.unsplash.com/photo-1560184897-ae75f418493e?auto=format&fit=crop&w=1200&q=80'),
 '19th Main, Sector 1, HSR Layout');

-- 5. PROPERTY_AMENITIES
INSERT INTO property_amenities (property_id, amenity_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 7), (1, 8), (1, 13),
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (2, 7), (2, 8), (2, 9), (2, 10), (2, 11), (2, 13),
(3, 1), (3, 2), (3, 3), (3, 5), (3, 7), (3, 9), (3, 12), (3, 14),
(4, 2), (4, 3), (4, 4), (4, 5),
(5, 2), (5, 3), (5, 4), (5, 7), (5, 8), (5, 11), (5, 13),
(6, 2), (6, 3), (6, 5), (6, 13),
(7, 1), (7, 3), (7, 6), (7, 10), (7, 13), (7, 14),
(8, 1), (8, 3), (8, 5), (8, 6), (8, 9), (8, 10), (8, 14),
(9, 1), (9, 2), (9, 3), (9, 5), (9, 8), (9, 12), (9, 13),
(10, 2), (10, 3), (10, 5),
(11, 1), (11, 3), (11, 4), (11, 7), (11, 10), (11, 13),
(12, 3), (12, 5);

-- 6. FAVOURITES
INSERT INTO favourites (user_id, property_id) VALUES
(4, 1), (4, 3), (4, 7), (4, 11),
(5, 1), (5, 2), (5, 5), (5, 8);

-- 7. BOOKINGS
INSERT INTO bookings (user_id, property_id, visit_date, move_in_date, status, notes) VALUES
(4, 1, '2026-12-16', '2026-12-22', 'Confirmed', 'Evening visit around 5 PM preferred.'),
(4, 7, '2026-12-18', '2026-12-26', 'Pending', 'Checking Wi-Fi speed for remote work.'),
(5, 3, '2026-12-15', '2026-12-20', 'Confirmed', 'Need EV charging slot availability.'),
(5, 8, '2026-12-17', '2026-12-21', 'Completed', 'Visited and liked the co-living lounge.'),
(4, 2, '2026-12-20', '2027-01-05', 'Pending', 'Visiting with family.');
