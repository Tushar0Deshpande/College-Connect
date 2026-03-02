const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getConversations);
router.get('/:userId', protect, getMessages);
router.post('/:receiverId', protect, sendMessage);

module.exports = router;
