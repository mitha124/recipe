const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  recipe:  { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' },
  type:    { type: String, enum: ['breakfast', 'lunch', 'dinner', 'system'], default: 'system' },
  isRead:  { type: Boolean, default: false },
  image:   { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
