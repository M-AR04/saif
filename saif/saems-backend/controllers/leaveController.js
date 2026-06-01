const pool = require('../config/db');

// Student explanation: Submit a new leave request
exports.applyForLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;
        const employeeId = req.user.employee_id;

        await pool.execute(
            'INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)',
            [employeeId, leaveType, startDate, endDate, reason]
        );

        res.status(201).json({ message: 'Leave request submitted successfully' });
    } catch (error) {
        console.error('Leave Request Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Student explanation: Get logged-in employee's leave requests
exports.getMyLeaves = async (req, res) => {
    try {
        const [leaves] = await pool.execute(
            'SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY created_at DESC',
            [req.user.employee_id]
        );
        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching leaves' });
    }
};

// Student explanation: For Manager/HR: Get all pending leave requests in their department
exports.getPendingLeaves = async (req, res) => {
    try {
        // Find the manager's department
        const [mgr] = await pool.execute('SELECT department_id FROM employees WHERE employee_id = ?', [req.user.employee_id]);
        const deptId = mgr[0].department_id;

        // Fetch leaves for employees in the same department
        const [leaves] = await pool.execute(
            `SELECT l.*, e.first_name, e.last_name 
             FROM leave_requests l 
             JOIN employees e ON l.employee_id = e.employee_id 
             WHERE l.status = 'Pending' AND e.department_id = ?`,
            [deptId]
        );
        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pending leaves' });
    }
};

// Student explanation: Approve or Reject a leave request
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { status } = req.body; // 'Approved' or 'Rejected'

        await pool.execute(
            'UPDATE leave_requests SET status = ? WHERE request_id = ?',
            [status, requestId]
        );

        res.json({ message: `Leave request ${status}` });
    } catch (error) {
        res.status(500).json({ message: 'Error updating leave status' });
    }
};
