const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { getBadge } = require('../utils/karmaUtils');

// Helper to generate token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Helper to build user response with karma & badge
const buildUserResponse = (user, includeToken = false) => {
  const badge = getBadge(user.karma || 0);
  const response = {
    _id: user._id,
    name: user.name,
    email: user.email,
    profilePicture: user.profilePicture,
    bio: user.bio,
    interests: user.interests,
    friends: user.friends,
    karma: user.karma || 0,
    badge: badge.badge,
    badgeTitle: badge.title,
    streak: user.streak || 0,
  };
  if (includeToken) {
    response.token = generateToken(user._id);
  }
  return response;
};

// @desc    Register a new user
// @route   POST /api/users/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password });

    if (user) {
      res.status(201).json(buildUserResponse(user, true));
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
const authUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json(buildUserResponse(user, true));
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
const getUserProfile = async (req, res) => {
  const badge = getBadge(req.user.karma || 0);
  res.json({
    ...req.user.toObject(),
    badge: badge.badge,
    badgeTitle: badge.title,
  });
};

// @desc    Get all users (for connections page)
// @route   GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    const usersWithBadges = users.map(u => {
      const obj = u.toObject();
      const badge = getBadge(obj.karma || 0);
      return { ...obj, badge: badge.badge, badgeTitle: badge.title };
    });
    res.json(usersWithBadges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
      user.interests = req.body.interests || user.interests;
      if (req.body.profilePicture) {
        user.profilePicture = req.body.profilePicture;
      }
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();
      res.json(buildUserResponse(updatedUser, true));
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add/Remove a friend (toggle connection)
// @route   PUT /api/users/connect/:id
const toggleConnection = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const targetUser = await User.findById(req.params.id);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFriend = currentUser.friends.some(friendId => friendId.equals(targetUser._id));

    if (isFriend) {
      currentUser.friends = currentUser.friends.filter(friendId => !friendId.equals(targetUser._id));
      targetUser.friends = targetUser.friends.filter(friendId => !friendId.equals(currentUser._id));
    } else {
      currentUser.friends.push(targetUser._id);
      targetUser.friends.push(currentUser._id);
    }

    await currentUser.save();
    await targetUser.save();

    const updatedCurrentUser = await User.findById(req.user._id).select('-password');
    res.json(updatedCurrentUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, authUser, getUserProfile, getAllUsers, updateUserProfile, toggleConnection };