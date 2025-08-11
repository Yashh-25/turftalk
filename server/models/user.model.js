// server/models/user.model.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  id: { type: String },
  avatar: { type: String }
}, {
  timestamps: true,
});

const User = mongoose.model('User', userSchema);
module.exports = User;