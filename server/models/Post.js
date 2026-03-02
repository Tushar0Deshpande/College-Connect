const mongoose = require('mongoose');

const postSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    content: { type: String, required: true },
    isAnonymous: { type: Boolean, default: false },
    images: [{ type: String }], // base64 encoded images, max 2
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        text: { type: String, required: true },
        name: { type: String, required: true },
        profilePicture: { type: String },
        isAnonymous: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    // Poll fields
    isPoll: { type: Boolean, default: false },
    pollQuestion: { type: String },
    pollOptions: [
      {
        text: { type: String, required: true },
        votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      },
    ],
  },
  { timestamps: true }
);

const Post = mongoose.model('Post', postSchema);
module.exports = Post;