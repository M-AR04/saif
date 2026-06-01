const pool = require('../config/db');

// Helper function: Calculate distance between two GPS coordinates in meters (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const p1 = lat1 * Math.PI / 180;
    const p2 = lat2 * Math.PI / 180;
    const dp = (lat2 - lat1) * Math.PI / 180;
    const dl = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(dp / 2) * Math.sin(dp / 2) +
        Math.cos(p1) * Math.cos(p2) *
        Math.sin(dl / 2) * Math.sin(dl / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
};

// Student explanation: Get the allowed geofence area to send to frontend
exports.getGeofence = async (req, res) => {
    try {
        const [settings] = await pool.execute('SELECT latitude, longitude, radius_meters FROM geofence_settings LIMIT 1');
        if (settings.length === 0) {
            return res.status(404).json({ message: 'Geofence not configured' });
        }
        res.json(settings[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching geofence' });
    }
};

// Student explanation: Get the reference face descriptor for the logged-in user
exports.getMyFace = async (req, res) => {
    try {
        const [users] = await pool.execute('SELECT face_descriptor FROM employees WHERE employee_id = ?', [req.user.employee_id]);
        if (users.length === 0 || !users[0].face_descriptor) {
            return res.status(404).json({ message: 'No face registered' });
        }
        res.json({ faceDescriptor: JSON.parse(users[0].face_descriptor) });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching face data' });
    }
};

// Student explanation: Handle check-in or check-out process
exports.recordAttendance = async (req, res) => {
    try {
        const { type, latitude, longitude } = req.body; // type is 'checkIn' or 'checkOut'
        const employeeId = req.user.employee_id;
        const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
        const now = new Date();

        // 1. Verify GPS Geofence on backend for security
        const [settings] = await pool.execute('SELECT latitude, longitude, radius_meters FROM geofence_settings LIMIT 1');
        if (settings.length > 0) {
            const geofence = settings[0];
            const distance = calculateDistance(latitude, longitude, geofence.latitude, geofence.longitude);
            if (distance > geofence.radius_meters) {
                return res.status(403).json({ message: `You are too far from the office. Distance: ${Math.round(distance)}m. Allowed: ${geofence.radius_meters}m` });
            }
        }

        // 2. Check if already checked in today
        const [records] = await pool.execute('SELECT * FROM attendance_records WHERE employee_id = ? AND date = ?', [employeeId, today]);

        if (type === 'checkIn') {
            if (records.length > 0) {
                return res.status(400).json({ message: 'Already checked in today' });
            }

            // Determine if late by checking shift
            let status = 'Present';
            const [shiftInfo] = await pool.execute(
                'SELECT s.start_time FROM shifts s JOIN employees e ON s.shift_id = e.shift_id WHERE e.employee_id = ?', 
                [employeeId]
            );
            
            if (shiftInfo.length > 0) {
                const shiftStartTime = shiftInfo[0].start_time; // '08:00:00'
                const [shiftHours, shiftMins] = shiftStartTime.split(':');
                const shiftDate = new Date();
                shiftDate.setHours(shiftHours, shiftMins, 0);
                
                // If checking in after shift start time, mark as Late
                if (now > shiftDate) {
                    status = 'Late';
                }
            }

            await pool.execute(
                'INSERT INTO attendance_records (employee_id, date, check_in_time, status) VALUES (?, ?, ?, ?)',
                [employeeId, today, now, status]
            );
            return res.json({ message: 'Checked in successfully!', status });

        } else if (type === 'checkOut') {
            if (records.length === 0) {
                return res.status(400).json({ message: 'You must check in first' });
            }
            if (records[0].check_out_time) {
                return res.status(400).json({ message: 'Already checked out today' });
            }

            await pool.execute(
                'UPDATE attendance_records SET check_out_time = ? WHERE record_id = ?',
                [now, records[0].record_id]
            );
            return res.json({ message: 'Checked out successfully!' });
        } else {
            return res.status(400).json({ message: 'Invalid action type' });
        }

    } catch (error) {
        console.error('Attendance Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Student explanation: Get attendance history for the logged-in employee
exports.getMyHistory = async (req, res) => {
    try {
        const [records] = await pool.execute(
            'SELECT date, check_in_time, check_out_time, status FROM attendance_records WHERE employee_id = ? ORDER BY date DESC',
            [req.user.employee_id]
        );
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching history' });
    }
};
