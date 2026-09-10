const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'secure_db.sqlite');

function getDbConnection() {
    return new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error connecting to sqlite:', err.message);
        }
    });
}

function initDb() {
    const db = getDbConnection();
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            full_name TEXT,
            hashed_password TEXT NOT NULL,
            role TEXT DEFAULT 'Officer'
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS sensitive_case_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT UNIQUE NOT NULL,
            victim_name TEXT,
            phone_number TEXT,
            address TEXT
        )`);
    });
    db.close();
}

module.exports = {
    getDbConnection,
    initDb
};
