
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "jalia.db"));

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Create patient care requests table
db.exec(`
    CREATE TABLE IF NOT EXISTS care_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_name TEXT NOT NULL,
        condition TEXT,
        diagnoses TEXT,
        details TEXT,
        county TEXT,
        schedule TEXT,
        status TEXT DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

module.exports = db;
