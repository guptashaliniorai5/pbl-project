const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'warden', 'staff', 'admin'],
      default: 'student',
      required: true,
    },
    erpId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    roomNumber: {
      type: String,
      trim: true,
      default: '',
    },
    hostelBlock: {
      type: String,
      trim: true,
      default: '',
    },
    specialization: {
      type: String,
      enum: ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleanliness', null],
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
