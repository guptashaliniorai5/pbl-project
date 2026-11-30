const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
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
    floor: {
      type: Number,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    occupants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: ['Occupied', 'Available', 'Maintenance'],
      default: 'Available',
    },
    monthlyFee: {
      type: Number,
      required: true,
    },
    feeStatusSummary: {
      status: {
        type: String,
        enum: ['Paid', 'Partial', 'Pending', 'Vacant'],
        default: 'Paid',
      },
      paidCount: { type: Number, default: 0 },
      totalCount: { type: Number, default: 0 },
      dueAmount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ hostelBlock: 1, roomNumber: 1 }, { unique: true });

module.exports = mongoose.model('Room', roomSchema);
