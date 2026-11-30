const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'snacks', 'dinner'],
      required: true,
    },
    score: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      trim: true,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const messMenuSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    required: true,
    unique: true,
  },
  breakfast: {
    type: String,
    required: true,
  },
  lunch: {
    type: String,
    required: true,
  },
  snacks: {
    type: String,
    required: true,
  },
  dinner: {
    type: String,
    required: true,
  },
  timings: {
    breakfast: { type: String, default: '07:30 AM - 09:30 AM' },
    lunch: { type: String, default: '12:30 PM - 02:30 PM' },
    snacks: { type: String, default: '05:00 PM - 06:00 PM' },
    dinner: { type: String, default: '07:45 PM - 09:45 PM' },
  },
  ratings: {
    type: [ratingSchema],
    default: [],
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
});

module.exports = mongoose.model('MessMenu', messMenuSchema);
