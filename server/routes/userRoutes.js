const express = require('express');
const router = express.Router();
const { 
    registerUser, 
    authUser, 
    getUserProfile, 
    getAllUsers, 
    updateUserProfile, // Import new function
    toggleConnection   // Import new function
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', authUser);

// Profile routes
router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile); // NEW: Route to update profile

router.get('/', protect, getAllUsers);

// Connection routes
router.put('/connect/:id', protect, toggleConnection); // NEW: Route to add/remove friend

module.exports = router;