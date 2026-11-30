const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Assigned', 'In Progress', 'Resolved'],
      required: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  roomNumber: {
    type: String,
    required: true,
    trim: true,
  },
  hostelBlock: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleanliness', 'Other'],
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Submitted', 'Assigned', 'In Progress', 'Resolved'],
    default: 'Submitted',
  },
  priority: {
    type: String,
    enum: ['Critical', 'High', 'Medium', 'Low'],
    default: 'Medium',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  aiPredictedCategory: {
    type: String,
    enum: ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleanliness', 'Other'],
  },
  aiPredictedEtaHours: {
    type: Number,
    default: 24,
  },
  aiConfidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.85,
  },
  aiSuggestion: {
    type: String,
    default: '',
  },
  timeline: {
    type: [timelineEntrySchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
});

module.exports = mongoose.model('Complaint', complaintSchema);
