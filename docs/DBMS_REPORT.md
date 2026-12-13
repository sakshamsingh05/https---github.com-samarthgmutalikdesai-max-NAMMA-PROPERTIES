# NAMMA PROPERTIES — DBMS Micro-Project Report (26CS3IPDBM)

## 1. Problem Definition & Scope
Urban rental markets in fast-growing cities like Bengaluru suffer from fragmented property listings, opaque pricing across localities, and a lack of visibility into sustainable housing features (solar heating, rainwater harvesting, EV charging, and Namma Metro proximity).

**Namma Properties** is a full-stack relational database-driven real estate rental management and analytics platform that:
1. Stores normalized user, locality, property, amenity, favourite, and booking records in **MySQL 8.0**.
2. Supports multi-criteria property search, filtering, sorting, user authentication, favourites, visit/rental bookings, and transactional Admin CRUD.
3. Derives real-time market and **sustainability/societal insights** using SQL Views, multi-table JOINs, correlated subqueries, and `GROUP BY`/`HAVING` aggregations.

---

## 2. Entity-Relationship (ER) Model

```mermaid
erDiagram
    USERS ||--o{ PROPERTIES : "owns (1:N)"
    USERS ||--o{ FAVOURITES : "saves (1:N)"
    USERS ||--o{ BOOKINGS : "requests (1:N)"
    LOCATIONS ||--o{ PROPERTIES : "hosts (1:N)"
    PROPERTIES ||--o{ PROPERTY_AMENITIES : "has (1:N)"
    AMENITIES ||--o{ PROPERTY_AMENITIES : "included_in (1:N)"
    PROPERTIES ||--o{ FAVOURITES : "saved_in (1:N)"
    PROPERTIES ||--o{ BOOKINGS : "booked_for (1:N)"

    USERS {
        int user_id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        varchar phone
        enum role
        timestamp created_at
    }
    LOCATIONS {
        int location_id PK
        varchar locality_name
        varchar city
        varchar state
        varchar pincode
        enum zone
        varchar nearest_metro_station
        decimal metro_distance_km
    }
    PROPERTIES {
        int property_id PK
        int owner_id FK
        int location_id FK
        varchar title
        text description
        enum property_type
        tinyint bhk
        tinyint bathrooms
        int area_sqft
        decimal monthly_rent
        decimal security_deposit
        enum furnishing
        date available_from
        enum status
        boolean is_eco_certified
        varchar image_url
        json gallery_urls
        varchar address_line
    }
    AMENITIES {
        int amenity_id PK
        varchar name UK
        enum category
        varchar icon_name
    }
    PROPERTY_AMENITIES {
        int property_id PK, FK
        int amenity_id PK, FK
    }
    FAVOURITES {
        int favourite_id PK
        int user_id FK
        int property_id FK
        timestamp created_at
    }
    BOOKINGS {
        int booking_id PK
        int user_id FK
        int property_id FK
        date visit_date
        date move_in_date
        enum status
        varchar notes
    }
```

---

## 3. Normalization & Relational Schema (Up to 3NF)

### First Normal Form (1NF)
- Every table has an atomic primary key (`user_id`, `location_id`, `property_id`, `amenity_id`, `favourite_id`, `booking_id`, and composite PK `(property_id, amenity_id)`).
- Multi-valued attributes such as **amenities** per property are eliminated from `properties` and modeled via the `property_amenities` junction table so no repeating groups or comma-separated lists exist in core tables.

### Second Normal Form (2NF)
- All non-key attributes are fully functionally dependent on the entire primary key.
- In `property_amenities(property_id, amenity_id)`, there are no non-key attributes partially dependent on only `property_id` or `amenity_id`.
- In `favourites` and `bookings`, surrogate primary keys (`favourite_id`, `booking_id`) plus `UNIQUE(user_id, property_id)` on `favourites` ensure clean entity integrity without partial dependencies.

### Third Normal Form (3NF)
- Transitive dependencies are eliminated:
  - **Location details (`city`, `state`, `pincode`, `zone`, `nearest_metro_station`, `metro_distance_km`)** depend on `locality_name` / `location_id`, NOT directly on `property_id`. Extracting `locations` removes the transitive dependency `property_id -> location_id -> (zone, pincode, metro_distance_km)`.
  - **Owner details (`full_name`, `email`, `phone`)** depend on `owner_id` (`users.user_id`), NOT on `property_id`.
  - **Amenity metadata (`name`, `category`)** depends on `amenity_id`, NOT on `(property_id, amenity_id)`.

---

## 4. SQL Concepts Implemented
- **DDL & Constraints:** `PRIMARY KEY`, `FOREIGN KEY` with `ON DELETE CASCADE` / `RESTRICT`, `UNIQUE` constraints (`uq_users_email`, `uq_user_property_fav`, `uq_locality_city_pincode`), `CHECK` constraints (`monthly_rent > 0`, `move_in_date >= visit_date`), and composite index `idx_properties_filter`.
- **Views:** `vw_property_listings`, `vw_locality_market_insights`, `vw_sustainability_adoption`, `vw_booking_demand_summary`.
- **JOINs & Subqueries:** Multi-table `INNER JOIN` + `LEFT JOIN` for property filtering and favourites; correlated subqueries in `/api/analytics/overview` and `database/analytics_queries.sql` to identify below-locality-average rental deals.
- **Transactions:** `POST /api/properties` and `PUT /api/properties/:id` wrap property and `property_amenities` writes in `BEGIN TRANSACTION` / `COMMIT` / `ROLLBACK`.

---

## 5. Data Analytics & Societal / Sustainability Insights
1. **Transit-Oriented Housing Affordability:** By joining `properties` and `locations`, we classify homes within `<= 1.5 km` of Namma Metro stations and compare rent per sq.ft against non-metro-adjacent areas—demonstrating how public transit access supports lower-emission urban commuting.
2. **Green Amenity Adoption:** `vw_sustainability_adoption` measures adoption percentages of Solar Water Heaters, Rainwater Harvesting, EV Charging Points, Waste Composting, and Rooftop Solar Power across rental inventory.
3. **Fair Rent Discovery:** Correlated subqueries surface available homes priced below their locality average, helping tenants find affordable options in high-demand neighborhoods.
