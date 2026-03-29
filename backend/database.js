const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/energy.db');
let db;

function init() {
    db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Database connection error:', err);
        } else {
            console.log('Connected to SQLite database');
            createTables();
            seedData();
        }
    });
}

function createTables() {
    db.run(`CREATE TABLE IF NOT EXISTS energy_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        region TEXT NOT NULL,
        consumption REAL NOT NULL,
        temperature REAL,
        view_type TEXT DEFAULT 'household',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS forecasts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        region TEXT NOT NULL,
        forecasted_consumption REAL NOT NULL,
        actual_consumption REAL,
        accuracy REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_activity (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        action TEXT,
        points INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
}

function seedData() {
    const today = new Date().toISOString().split('T')[0];
    
    db.get('SELECT COUNT(*) as count FROM energy_data', (err, row) => {
        if (row.count === 0) {
            const mockData = [
                ['2024-01-01', 'north', 245, 18, 'household'],
                ['2024-01-02', 'north', 260, 19, 'household'],
                ['2024-01-03', 'north', 235, 17, 'household'],
                ['2024-01-04', 'north', 280, 20, 'household'],
                ['2024-01-05', 'north', 290, 22, 'household'],
                ['2024-01-06', 'north', 310, 23, 'household'],
                ['2024-01-07', 'north', 285, 21, 'household']
            ];
            
            const stmt = db.prepare('INSERT INTO energy_data (date, region, consumption, temperature, view_type) VALUES (?, ?, ?, ?, ?)');
            mockData.forEach(data => stmt.run(data));
            stmt.finalize();
        }
    });
}

function getData(callback) {
    db.all('SELECT * FROM energy_data ORDER BY date DESC LIMIT 30', callback);
}

function addData(data, callback) {
    db.run(
        'INSERT INTO energy_data (date, region, consumption, temperature, view_type) VALUES (?, ?, ?, ?, ?)',
        [data.date, data.region, data.consumption, data.temperature, data.view_type],
        callback
    );
}

function addForecast(forecast, callback) {
    db.run(
        'INSERT INTO forecasts (date, region, forecasted_consumption) VALUES (?, ?, ?)',
        [forecast.date, forecast.region, forecast.forecasted_consumption],
        callback
    );
}

module.exports = { init, getData, addData, addForecast };