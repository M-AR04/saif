const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, checkRole } = require('../middleware/auth');

// All these routes require login AND HR role (role_id = 3)
router.use(verifyToken, checkRole([3]));

router.get('/employees', adminController.getAllEmployees);
router.get('/reports', adminController.getAttendanceReports);
router.get('/stats', adminController.getDashboardStats);
router.put('/geofence', adminController.updateGeofence);

module.exports = router;
