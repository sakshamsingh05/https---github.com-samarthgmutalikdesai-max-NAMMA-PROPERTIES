# NAMMA PROPERTIES

A full-stack real estate rental management platform and DBMS analytics project built with **React.js**, **Tailwind CSS**, **Node.js / Express.js**, and **MySQL 8.0**.

## Project Structure
- `database/schema.sql` — 3NF MySQL schema (7 tables, constraints, indexes, and 4 analytical SQL views)
- `database/seed.sql` — Sample Bengaluru rental properties, localities, amenities, users, favourites, and bookings
- `database/analytics_queries.sql` — Showcase SQL queries (JOINs, correlated subqueries, `GROUP BY`/`HAVING`, views)
- `docs/DBMS_REPORT.md` — ER Diagram, 1NF/2NF/3NF normalization justification, and rubric alignment
- `backend/` — Express.js REST API with `mysql2`, JWT authentication, transactional Admin CRUD, and SQL analytics
- `frontend/` — React.js + Tailwind CSS green-and-white UI

## Quick Start

### 1. Configure Backend & Initialize MySQL
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL DB_USER and DB_PASSWORD
npm install
npm run init-db
npm run dev
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### Demo Accounts (Password: `Password@123`)
- **Admin:** `admin@nammaproperties.in`
- **Tenant:** `ananya@example.com`
