const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profilePicture: { type: String, default: 'https://placehold.co/100x100/7C3AED/FFFFFF?text=U&font=inter' },
    bio: { type: String, default: '' },
    interests: [{ type: String }],
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    karma: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    lastPostDate: { type: Date },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;