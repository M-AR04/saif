const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Employee routes
router.post('/apply', leaveController.applyForLeave);
router.get('/my-leaves', leaveController.getMyLeaves);

// Manager/HR routes (role 2 and 3)
router.get('/pending', checkRole([2, 3]), leaveController.getPendingLeaves);
router.put('/:requestId/status', checkRole([2, 3]), leaveController.updateLeaveStatus);

module.exports = router;
