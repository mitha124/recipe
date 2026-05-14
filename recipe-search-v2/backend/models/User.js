const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, required: true, minlength: 6, select: false },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  bio:          { type: String, default: '' },
  profileImage: { type: String, default: '' },
  savedRecipes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }],
  isActive:     { type: Boolean, default: true },

  // ── Notification Preferences ──────────────────────────────
  notificationSettings: {
    enabled:          { type: Boolean, default: true  }, // Master ON/OFF
    emailEnabled:     { type: Boolean, default: true  }, // Send email
    webEnabled:       { type: Boolean, default: true  }, // Show in bell

    // Morning slot
    morningEnabled:   { type: Boolean, default: true  },
    morningTime:      { type: String,  default: '07:00' }, // HH:MM 24h

    // Afternoon slot
    afternoonEnabled: { type: Boolean, default: true  },
    afternoonTime:    { type: String,  default: '13:00' },

    // Night slot
    nightEnabled:     { type: Boolean, default: true  },
    nightTime:        { type: String,  default: '20:00' },
  },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (pwd) {
  return bcrypt.compare(pwd, this.password);
};

userSchema.methods.generateToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

module.exports = mongoose.model('User', userSchema);
