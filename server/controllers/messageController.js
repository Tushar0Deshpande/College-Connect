const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Send a message to a friend
// @route   POST /api/messages/:receiverId
const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const receiverId = req.params.receiverId;
    const senderId = req.user._id;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    // Verify they are friends
    const sender = await User.findById(senderId);
    const isFriend = sender.friends.some(f => f.equals(receiverId));
    if (!isFriend) {
      return res.status(403).json({ message: 'You can only message your friends' });
    }

    const message = await Message.create({
      sender: senderId,
      receiver: receiverId,
      text: text.trim(),
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name profilePicture')
      .populate('receiver', 'name profilePicture');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get messages between current user and another user
// @route   GET /api/messages/:userId
const getMessages = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId },
      ],
    })
      .populate('sender', 'name profilePicture')
      .populate('receiver', 'name profilePicture')
      .sort({ createdAt: 1 }); // Oldest first

    // Mark unread messages as read
    await Message.updateMany(
      { sender: otherUserId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get list of conversations (unique users messaged with)
// @route   GET /api/messages
const getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Get all messages involving current user, grouped by other user
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { receiver: currentUserId }],
    })
      .populate('sender', 'name profilePicture')
      .populate('receiver', 'name profilePicture')
      .sort({ createdAt: -1 });

    // Build unique conversations with last message
    const conversationsMap = new Map();
    
    for (const msg of messages) {
      const otherUser = msg.sender._id.equals(currentUserId) ? msg.receiver : msg.sender;
      const otherUserId = otherUser._id.toString();

      if (!conversationsMap.has(otherUserId)) {
        // Count unread messages from this user
        const unreadCount = await Message.countDocuments({
          sender: otherUser._id,
          receiver: currentUserId,
          read: false,
        });

        conversationsMap.set(otherUserId, {
          user: otherUser,
          lastMessage: msg,
          unreadCount,
        });
      }
    }

    const conversations = Array.from(conversationsMap.values());
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMessage, getMessages, getConversations };
