// backend/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// DB file will be created in backend/ folder
const dbPath = path.join(__dirname, 'land_records.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening SQLite database:', err.message);
  } else {
    console.log('✅ SQLite database connected at', dbPath);
  }
});

// Create table + seed data
db.serialize(() => {
  // ------------------------------
  // Create land_records table
  // ------------------------------
  db.run(
    `CREATE TABLE IF NOT EXISTS land_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_name TEXT NOT NULL,
      survey_number TEXT NOT NULL UNIQUE,
      aadhaar_number TEXT NOT NULL UNIQUE,
      village TEXT NOT NULL,
      hobli TEXT NOT NULL,
      taluk TEXT NOT NULL,
      district TEXT NOT NULL,
      total_area_acres REAL NOT NULL,
      tax_due_amount REAL NOT NULL,
      last_payment_date TEXT
    )`,
    (err) => {
      if (err) {
        console.error('❌ Error creating land_records table:', err.message);
      } else {
        console.log('✅ land_records table ready');

        // Seed only if table is empty
        db.get('SELECT COUNT(*) AS count FROM land_records', (err, row) => {
          if (err) {
            console.error('❌ Error checking land_records count:', err.message);
            return;
          }

          if (row.count === 0) {
            console.log('ℹ️ Seeding sample land records...');

            const insertStmt = db.prepare(
              `INSERT INTO land_records 
              (owner_name, survey_number, aadhaar_number, village, hobli, taluk, district, total_area_acres, tax_due_amount, last_payment_date)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            );

            const sampleRecords = [
              [
                'Ramesh Gowda',
                'SYN-101',
                '123412341234',
                'Hosakote',
                'Hosakote',
                'Bangalore East',
                'Bengbgaluru Rural',
                2.5,
                0,
                '2025-01-10',
              ],
              [
                'Lakshmi Amma',
                'SYN-102',
                '567856785678',
                'Kudlu',
                'Sarjapur',
                'Anekal',
                'Bengaluru Urban',
                1.2,
                1500,
                '2024-11-01',
              ],
              [
                'Mahesh',
                'SYN-103',
                '999988887777',
                'Belur',
                'Belur',
                'Belur',
                'Hassan',
                3.0,
                800,
                '2024-09-15',
              ],
              [
                'Savitha',
                'SYN-104',
                '444433332222',
                'Sagara',
                'Sagara',
                'Sagara',
                'Shivamogga',
                0.8,
                0,
                '2024-12-20',
              ],
              [
                'Prakash',
                'SYN-105',
                '111122223333',
                'Madikeri',
                'Madikeri',
                'Madikeri',
                'Kodagu',
                5.0,
                2500,
                '2024-10-05',
              ],
            ];

            sampleRecords.forEach((record) => {
              insertStmt.run(record, (err) => {
                if (err) {
                  console.error('❌ Error inserting sample record:', err.message);
                }
              });
            });

            insertStmt.finalize(() => {
              console.log('✅ Sample land records seeded');
            });
          } else {
            console.log(`ℹ️ land_records already has ${row.count} rows, skipping seed`);
          }
        });
      }
    }
  );

  // ------------------------------
  // Create transactions table
  // ------------------------------
  db.run(
    `CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      land_record_id INTEGER NOT NULL,
      receipt_id TEXT NOT NULL,
      amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      paid_at TEXT NOT NULL,
      FOREIGN KEY (land_record_id) REFERENCES land_records(id)
    )`,
    (err) => {
      if (err) {
        console.error('❌ Error creating transactions table:', err.message);
      } else {
        console.log('✅ transactions table ready');
      }
    }
  );
});

module.exports = db;
