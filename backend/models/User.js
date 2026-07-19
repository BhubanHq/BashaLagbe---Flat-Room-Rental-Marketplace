const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  // Not required for accounts created via Google OAuth (see googleId below)
  passwordHash: { type: String, required: function () { return !this.googleId; } },
  role: { type: String, enum: ['renter', 'owner', 'admin'], required: true, default: 'renter' },
  googleId: { type: String, unique: true, sparse: true, index: true },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
