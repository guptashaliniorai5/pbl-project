const mongoose = require('mongoose');

const gateLogSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['Entry', 'Exit', 'Visitor'],
    required: true,
  },
  visitorName: {
    type: String,
    trim: true,
    default: '',
  },
  purpose: {
    type: String,
    required: true,
    trim: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
});

module.exports = mongoose.model('GateLog', gateLogSchema);
