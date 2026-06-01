const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Student explanation: This function handles user login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check if email exists in database
        const [users] = await pool.execute('SELECT * FROM employees WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = users[0];

        // 2. Compare the provided password with the hashed password in database
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 3. Generate a JWT token containing user ID and role
        const token = jwt.sign(
            { employee_id: user.employee_id, role_id: user.role_id, name: user.first_name },
            process.env.JWT_SECRET || 'super_secret_graduation_project_key',
            { expiresIn: '8h' } // Token expires in 8 hours
        );

        // 4. Send success response with token and basic user info
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.employee_id,
                name: `${user.first_name} ${user.last_name}`,
                role_id: user.role_id,
                hasFaceData: user.face_descriptor ? true : false
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Student explanation: This function registers a new employee (Usually done by HR, but allowed here for student demo)
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, roleId, departmentId, shiftId } = req.body;

        // 1. Check if email already exists
        const [existing] = await pool.execute('SELECT email FROM employees WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // 2. Hash the password for security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Insert new user into database
        const [result] = await pool.execute(
            'INSERT INTO employees (first_name, last_name, email, password_hash, role_id, department_id, shift_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [firstName, lastName, email, hashedPassword, roleId || 1, departmentId || 1, shiftId || 1]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Student explanation: Saves the AI face descriptors array to the database for future recognition
exports.registerFace = async (req, res) => {
    try {
        const { faceDescriptor } = req.body;
        const employeeId = req.user.employee_id; // Extracted from JWT token

        if (!faceDescriptor) {
            return res.status(400).json({ message: 'No face data provided' });
        }

        // Save the face array as a JSON string in the database
        await pool.execute(
            'UPDATE employees SET face_descriptor = ? WHERE employee_id = ?',
            [JSON.stringify(faceDescriptor), employeeId]
        );

        res.json({ message: 'Face data registered successfully' });
    } catch (error) {
        console.error('Face Registration Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Student explanation: Fetches the logged-in user's profile
exports.getProfile = async (req, res) => {
    try {
        const [users] = await pool.execute(
            `SELECT e.employee_id, e.first_name, e.last_name, e.email, r.role_name, d.department_name, s.shift_name, e.face_descriptor 
             FROM employees e 
             LEFT JOIN roles r ON e.role_id = r.role_id
             LEFT JOIN departments d ON e.department_id = d.department_id
             LEFT JOIN shifts s ON e.shift_id = s.shift_id
             WHERE e.employee_id = ?`,
            [req.user.employee_id]
        );

        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = users[0];
        // Don't send the huge face array back, just a boolean
        user.hasFaceData = user.face_descriptor ? true : false;
        delete user.face_descriptor;

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
