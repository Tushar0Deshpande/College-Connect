const express = require('express');
const router = express.Router();
const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getPendingRequests,
  getSentRequests,
  getFriends,
  getConnectionStatus,
} = require('../controllers/connectionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/request/:id', protect, sendRequest);
router.put('/accept/:requestId', protect, acceptRequest);
router.put('/reject/:requestId', protect, rejectRequest);
router.get('/pending', protect, getPendingRequests);
router.get('/sent', protect, getSentRequests);
router.get('/friends', protect, getFriends);
router.get('/status/:userId', protect, getConnectionStatus);

module.exports = router;
