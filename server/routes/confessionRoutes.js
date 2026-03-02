const express = require('express');
const router = express.Router();
const { createConfession, getConfessions, reactToConfession } = require('../controllers/confessionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createConfession);
router.get('/', protect, getConfessions);
router.put('/:id/react', protect, reactToConfession);

module.exports = router;
