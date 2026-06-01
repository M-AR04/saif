const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, async (err) => {
    if (err) {
        console.error('Error opening DB:', err);
        return;
    }
    
    try {
        const newHash = await bcrypt.hash('password123', 10);
        console.log('Generated hash for "password123":', newHash);
        
        db.run('UPDATE employees SET password_hash = ? WHERE employee_id = 1', [newHash], async function(err) {
            if (err) {
                console.error('Error updating password:', err);
                db.close();
                return;
            }
            console.log('Successfully updated password in database.');
            
            // Validate the update
            db.get('SELECT password_hash FROM employees WHERE employee_id = 1', async (err, row) => {
                if (err) {
                    console.error(err);
                } else {
                    const match = await bcrypt.compare('password123', row.password_hash);
                    console.log('Validated password match in DB:', match);
                }
                db.close();
            });
        });
    } catch (err) {
        console.error(err);
        db.close();
    }
});
