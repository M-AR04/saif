const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken } = require('../middleware/auth');

// All attendance routes require the user to be logged in
router.use(verifyToken);

router.get('/geofence', attendanceController.getGeofence);
router.get('/my-face', attendanceController.getMyFace);
router.post('/record', attendanceController.recordAttendance);
router.get('/history', attendanceController.getMyHistory);

module.exports = router;
