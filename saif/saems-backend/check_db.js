const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening DB:', err);
        return;
    }
    
    db.all('SELECT * FROM employees', async (err, rows) => {
        if (err) {
            console.error('Error querying employees:', err);
            return;
        }
        console.log('Employees in DB:', rows);
        
        if (rows.length > 0) {
            const match = await bcrypt.compare('password123', rows[0].password_hash);
            console.log('Password match test for "password123":', match);
        } else {
            console.log('No employees found in DB!');
        }
        
        db.close();
    });
});
