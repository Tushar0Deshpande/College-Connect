const mongoose = require('mongoose');

const confessionSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    content: { type: String, required: true },
    reactions: {
      fire: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      laugh: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      cry: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      skull: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
  },
  { timestamps: true }
);

const Confession = mongoose.model('Confession', confessionSchema);
module.exports = Confession;
