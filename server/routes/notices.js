const express = require('express');
const Notice = require('../models/Notice');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const notices = await Notice.find({})
      .populate('postedBy', 'name role')
      .sort({ pinned: -1, createdAt: -1 });
    res.json({ notices });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notices', error: err.message });
  }
});

router.post('/', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const { title, content, category, pinned } = req.body;
    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Title, content, and category are required' });
    }

    const notice = await Notice.create({
      title,
      content,
      category,
      postedBy: req.user._id,
      pinned: Boolean(pinned),
    });

    const populated = await Notice.findById(notice._id).populate('postedBy', 'name role');
    res.status(201).json({ notice: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create notice', error: err.message });
  }
});

router.delete('/:id', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Notice not found' });
    }
    res.json({ message: 'Notice deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete notice', error: err.message });
  }
});

module.exports = router;
