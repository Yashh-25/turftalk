// server/models/group.model.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const groupSchema = new Schema({
  name: { type: String, required: true },
  users: [{ type: Schema.Types.ObjectId, ref: 'User' }] // This creates a relationship to the User model
}, {
  timestamps: true,
});

const Group = mongoose.model('Group', groupSchema);
module.exports = Group;