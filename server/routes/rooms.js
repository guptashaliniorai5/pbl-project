const express = require('express');
const Room = require('../models/Room');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.block) filter.hostelBlock = req.query.block;
    if (req.query.status) filter.status = req.query.status;

    const rooms = await Room.find(filter)
      .populate('occupants', 'name erpId email phone')
      .sort({ hostelBlock: 1, roomNumber: 1 });

    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch rooms', error: err.message });
  }
});

router.patch('/:id', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('occupants', 'name erpId email phone');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update room', error: err.message });
  }
});

module.exports = router;
