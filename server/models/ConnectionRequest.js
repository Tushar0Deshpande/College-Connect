const mongoose = require('mongoose');

const connectionRequestSchema = mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    status: { 
      type: String, 
      enum: ['pending', 'accepted', 'rejected'], 
      default: 'pending' 
    },
  },
  { timestamps: true }
);

// Prevent duplicate requests between same two users
connectionRequestSchema.index({ from: 1, to: 1 }, { unique: true });

const ConnectionRequest = mongoose.model('ConnectionRequest', connectionRequestSchema);
module.exports = ConnectionRequest;
