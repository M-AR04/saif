const pool = require('../config/db');

// Get all employees for the HR Dashboard
exports.getAllEmployees = async (req, res) => {
    try {
        const [employees] = await pool.execute(
            `SELECT e.employee_id, e.first_name, e.last_name, e.email, r.role_name, d.department_name, s.shift_name, e.created_at
             FROM employees e
             LEFT JOIN roles r ON e.role_id = r.role_id
             LEFT JOIN departments d ON e.department_id = d.department_id
             LEFT JOIN shifts s ON e.shift_id = s.shift_id`
        );
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching employees' });
    }
};

// Get company-wide attendance reports
exports.getAttendanceReports = async (req, res) => {
    try {
        // Simple report: Get attendance for the last 30 days
        const [reports] = await pool.execute(
            `SELECT a.date, a.check_in_time, a.check_out_time, a.status, e.first_name, e.last_name, d.department_name
             FROM attendance_records a
             JOIN employees e ON a.employee_id = e.employee_id
             LEFT JOIN departments d ON e.department_id = d.department_id
             ORDER BY a.date DESC LIMIT 100`
        );
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reports' });
    }
};

// Get stats for charts
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Total employees
        const [empCount] = await pool.execute('SELECT COUNT(*) as total FROM employees');
        
        // Present today
        const [presentCount] = await pool.execute('SELECT COUNT(*) as total FROM attendance_records WHERE date = ? AND status = "Present"', [today]);
        
        // Late today
        const [lateCount] = await pool.execute('SELECT COUNT(*) as total FROM attendance_records WHERE date = ? AND status = "Late"', [today]);

        // Pending leaves
        const [leaveCount] = await pool.execute('SELECT COUNT(*) as total FROM leave_requests WHERE status = "Pending"');

        res.json({
            totalEmployees: empCount[0].total,
            presentToday: presentCount[0].total,
            lateToday: lateCount[0].total,
            pendingLeaves: leaveCount[0].total
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats' });
    }
};

// Update Geofence Settings
exports.updateGeofence = async (req, res) => {
    try {
        const { latitude, longitude, radius } = req.body;
        await pool.execute(
            'UPDATE geofence_settings SET latitude = ?, longitude = ?, radius_meters = ? WHERE setting_id = 1',
            [latitude, longitude, radius]
        );
        res.json({ message: 'Geofence updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating geofence' });
    }
};
