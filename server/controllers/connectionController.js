const ConnectionRequest = require('../models/ConnectionRequest');
const User = require('../models/User');

// @desc    Send a connection request
// @route   POST /api/connections/request/:id
const sendRequest = async (req, res) => {
  try {
    const toUserId = req.params.id;
    const fromUserId = req.user._id;

    if (fromUserId.equals(toUserId)) {
      return res.status(400).json({ message: 'Cannot send request to yourself' });
    }

    // Check if a request already exists in either direction
    const existingRequest = await ConnectionRequest.findOne({
      $or: [
        { from: fromUserId, to: toUserId },
        { from: toUserId, to: fromUserId },
      ],
    });

    if (existingRequest) {
      if (existingRequest.status === 'accepted') {
        return res.status(400).json({ message: 'Already connected' });
      }
      if (existingRequest.status === 'pending') {
        return res.status(400).json({ message: 'Request already pending' });
      }
      // If rejected, allow re-sending by updating the existing one
      if (existingRequest.status === 'rejected') {
        existingRequest.from = fromUserId;
        existingRequest.to = toUserId;
        existingRequest.status = 'pending';
        await existingRequest.save();
        const populated = await ConnectionRequest.findById(existingRequest._id)
          .populate('from', 'name profilePicture')
          .populate('to', 'name profilePicture');
        return res.status(201).json(populated);
      }
    }

    const request = await ConnectionRequest.create({
      from: fromUserId,
      to: toUserId,
    });

    const populated = await ConnectionRequest.findById(request._id)
      .populate('from', 'name profilePicture')
      .populate('to', 'name profilePicture');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept a connection request
// @route   PUT /api/connections/accept/:requestId
const acceptRequest = async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Only the recipient can accept
    if (!request.to.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to accept this request' });
    }

    request.status = 'accepted';
    await request.save();

    // Add each other to friends arrays
    await User.findByIdAndUpdate(request.from, { $addToSet: { friends: request.to } });
    await User.findByIdAndUpdate(request.to, { $addToSet: { friends: request.from } });

    const populated = await ConnectionRequest.findById(request._id)
      .populate('from', 'name profilePicture')
      .populate('to', 'name profilePicture');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject a connection request
// @route   PUT /api/connections/reject/:requestId
const rejectRequest = async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (!request.to.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to reject this request' });
    }

    request.status = 'rejected';
    await request.save();

    res.json({ message: 'Request rejected' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pending requests received by current user
// @route   GET /api/connections/pending
const getPendingRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      to: req.user._id,
      status: 'pending',
    })
      .populate('from', 'name profilePicture bio interests')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get sent requests by current user
// @route   GET /api/connections/sent
const getSentRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      from: req.user._id,
      status: 'pending',
    })
      .populate('to', 'name profilePicture bio interests')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's friends (accepted connections)
// @route   GET /api/connections/friends
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('friends', 'name profilePicture bio interests');
    res.json(user.friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get connection status with a specific user
// @route   GET /api/connections/status/:userId
const getConnectionStatus = async (req, res) => {
  try {
    const request = await ConnectionRequest.findOne({
      $or: [
        { from: req.user._id, to: req.params.userId },
        { from: req.params.userId, to: req.user._id },
      ],
      status: { $in: ['pending', 'accepted'] },
    });

    if (!request) {
      return res.json({ status: 'none' });
    }

    res.json({
      status: request.status,
      direction: request.from.equals(req.user._id) ? 'sent' : 'received',
      requestId: request._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getPendingRequests,
  getSentRequests,
  getFriends,
  getConnectionStatus,
};
