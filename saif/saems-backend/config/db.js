const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Path to SQLite database file
let dbPath = path.join(__dirname, '..', 'database.sqlite');

// On Vercel (or serverless environments), we copy the database to /tmp so we can write to it!
if (process.env.VERCEL) {
    const tmpDbPath = path.join('/tmp', 'database.sqlite');
    // If the database doesn't exist in /tmp, copy it from the bundled folder
    if (!fs.existsSync(tmpDbPath)) {
        try {
            fs.copyFileSync(dbPath, tmpDbPath);
            console.log('Successfully copied SQLite database to /tmp for writing');
        } catch (e) {
            console.error('Failed to copy SQLite database to /tmp:', e);
        }
    }
    dbPath = tmpDbPath;
}

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening SQLite database:', err);
    } else {
        console.log('Successfully connected to SQLite database at:', dbPath);
    }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Initialize database schema and default mock data if database is new
const initializeDb = () => {
    db.serialize(() => {
        // 1. Roles Table
        db.run(`CREATE TABLE IF NOT EXISTS roles (
            role_id INTEGER PRIMARY KEY AUTOINCREMENT,
            role_name TEXT NOT NULL UNIQUE
        )`);

        // Seed Default Roles
        db.run(`INSERT OR IGNORE INTO roles (role_id, role_name) VALUES 
            (1, 'Employee'), 
            (2, 'Manager'), 
            (3, 'HR')`);

        // 2. Departments Table
        db.run(`CREATE TABLE IF NOT EXISTS departments (
            department_id INTEGER PRIMARY KEY AUTOINCREMENT,
            department_name TEXT NOT NULL UNIQUE
        )`);

        // Seed Default Departments
        db.run(`INSERT OR IGNORE INTO departments (department_id, department_name) VALUES 
            (1, 'Information Technology'), 
            (2, 'Human Resources'), 
            (3, 'Sales')`);

        // 3. Shifts Table
        db.run(`CREATE TABLE IF NOT EXISTS shifts (
            shift_id INTEGER PRIMARY KEY AUTOINCREMENT,
            shift_name TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL
        )`);

        // Seed Default Shifts
        db.run(`INSERT OR IGNORE INTO shifts (shift_id, shift_name, start_time, end_time) VALUES 
            (1, 'Morning Shift', '08:00:00', '16:00:00'),
            (2, 'Night Shift', '16:00:00', '00:00:00')`);

        // 4. Employees Table
        db.run(`CREATE TABLE IF NOT EXISTS employees (
            employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role_id INTEGER NOT NULL,
            department_id INTEGER,
            shift_id INTEGER,
            face_descriptor TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (role_id) REFERENCES roles(role_id),
            FOREIGN KEY (department_id) REFERENCES departments(department_id),
            FOREIGN KEY (shift_id) REFERENCES shifts(shift_id)
        )`);

        // Seed Admin Account (Password: 'password123')
        db.run(`INSERT OR IGNORE INTO employees (employee_id, first_name, last_name, email, password_hash, role_id, department_id, shift_id) 
            VALUES (1, 'Admin', 'User', 'admin@saems.com', '$2a$10$4a5UGT35XJiQUW67M/ynOu9Ci/wvx3ezKRHHtqNncwnL7pR4DGNfq', 3, 2, 1)`);

        // 5. Geofence Settings Table
        db.run(`CREATE TABLE IF NOT EXISTS geofence_settings (
            setting_id INTEGER PRIMARY KEY AUTOINCREMENT,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            radius_meters INTEGER NOT NULL DEFAULT 100,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed Default Geofence (Applied Science Private University)
        db.run(`INSERT OR IGNORE INTO geofence_settings (setting_id, latitude, longitude, radius_meters) 
            VALUES (1, 32.028537, 35.875225, 200)`);

        // 6. Attendance Records Table
        db.run(`CREATE TABLE IF NOT EXISTS attendance_records (
            record_id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            check_in_time TEXT NOT NULL,
            check_out_time TEXT,
            status TEXT DEFAULT 'Present',
            FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
        )`);

        // 7. Leave Requests Table
        db.run(`CREATE TABLE IF NOT EXISTS leave_requests (
            request_id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            leave_type TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            reason TEXT,
            status TEXT DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
        )`);

        // 8. Audit Logs Table
        db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
            log_id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER,
            action TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
        )`);

        console.log('SQLite database tables initialized successfully');
    });
};

initializeDb();

// Promise wrapper to mimic mysql2 promise pool execute function
const execute = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        // Convert MySQL INSERT IGNORE to SQLite INSERT OR IGNORE automatically
        let sqliteSql = sql.replace(/INSERT IGNORE/gi, 'INSERT OR IGNORE');

        // Check if query is a SELECT
        const isSelect = sqliteSql.trim().toUpperCase().startsWith('SELECT');

        if (isSelect) {
            db.all(sqliteSql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve([rows]); // Wrap in array to mimic mysql [rows, fields] format
                }
            });
        } else {
            db.run(sqliteSql, params, function (err) {
                if (err) {
                    reject(err);
                } else {
                    // Mimic mysql insertId and affectedRows format
                    resolve([{
                        insertId: this.lastID,
                        affectedRows: this.changes
                    }]);
                }
            });
        }
    });
};

module.exports = { execute };
