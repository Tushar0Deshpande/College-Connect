const express = require('express');
const router = express.Router();
const { createPost, getPosts, likePost, commentOnPost, votePoll } = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createPost);
router.get('/', protect, getPosts);
router.put('/:id/like', protect, likePost);
router.put('/:id/vote', protect, votePoll);
router.post('/:id/comments', protect, commentOnPost);

module.exports = router;