const mongoose = require('mongoose');
 
const groupSchema = new mongoose.Schema({
  groupId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  members: [{ type: String }],
  createdBy: { type: String },
  avatar: { type: String, default: '' },
  lastMessage: {
    text: String,
    senderId: String,
    senderName: String,
    timestamp: Date,
  },
}, { timestamps: true });
 
module.exports = mongoose.model('Group', groupSchema);
 