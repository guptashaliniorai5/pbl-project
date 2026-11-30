const express = require('express');
const GateLog = require('../models/GateLog');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    }

    const logs = await GateLog.find(filter)
      .populate('studentId', 'name erpId roomNumber hostelBlock')
      .populate('approvedBy', 'name role')
      .sort({ timestamp: -1 });

    res.json({ logs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch gate logs', error: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { type, visitorName, purpose } = req.body;
    if (!['Entry', 'Exit', 'Visitor'].includes(type) || !purpose) {
      return res.status(400).json({ message: 'Valid type and purpose are required' });
    }

    const log = await GateLog.create({
      studentId: req.body.studentId || req.user._id,
      type,
      visitorName: visitorName || '',
      purpose,
      timestamp: new Date(),
      approvedBy: req.user.role === 'warden' ? req.user._id : null,
    });

    const populated = await GateLog.findById(log._id)
      .populate('studentId', 'name erpId roomNumber hostelBlock')
      .populate('approvedBy', 'name role');

    res.status(201).json({ log: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create gate log', error: err.message });
  }
});

module.exports = router;
