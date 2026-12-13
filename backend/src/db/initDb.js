const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  });

  try {
    console.log('Running schema.sql...');
    await connection.query(schemaSql);
    console.log('Running seed.sql...');
    await connection.query(seedSql);

    // Ensure seeded users have a fresh valid bcrypt hash for 'Password@123'
    const passwordHash = await bcrypt.hash('Password@123', 10);
    await connection.query('USE namma_properties; UPDATE users SET password_hash = ?', [passwordHash]);

    console.log('Database namma_properties initialized and seeded successfully.');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
