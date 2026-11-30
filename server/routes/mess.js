const express = require('express');
const MessMenu = require('../models/MessMenu');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

router.get('/', async (req, res) => {
  try {
    const menus = await MessMenu.find({}).lean();
    menus.sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day));
    res.json({ menus });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch mess menu', error: err.message });
  }
});

router.post('/:day/rate', protect, async (req, res) => {
  try {
    const { mealType, score, comment } = req.body;
    const numericScore = Number(score);
    if (!['breakfast', 'lunch', 'snacks', 'dinner'].includes(mealType)) {
      return res.status(400).json({ message: 'Invalid mealType' });
    }
    if (Number.isNaN(numericScore) || numericScore < 1 || numericScore > 5) {
      return res.status(400).json({ message: 'Score must be between 1 and 5' });
    }

    const menu = await MessMenu.findOne({ day: req.params.day });
    if (!menu) {
      return res.status(404).json({ message: `Menu for ${req.params.day} not found` });
    }

    menu.ratings.push({
      studentId: req.user._id,
      mealType,
      score: numericScore,
      comment: comment || '',
      createdAt: new Date(),
    });

    const total = menu.ratings.reduce((acc, r) => acc + r.score, 0);
    menu.averageRating = Number((total / menu.ratings.length).toFixed(2));
    await menu.save();

    res.status(201).json({ menu });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit rating', error: err.message });
  }
});

router.put('/:day', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const updated = await MessMenu.findOneAndUpdate(
      { day: req.params.day },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: `Menu for ${req.params.day} not found` });
    }
    res.json({ menu: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update mess menu', error: err.message });
  }
});

module.exports = router;
