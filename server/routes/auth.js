const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    erpId: user.erpId,
    roomNumber: user.roomNumber,
    hostelBlock: user.hostelBlock,
    specialization: user.specialization,
    phone: user.phone,
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, erpId, roomNumber, hostelBlock, specialization, phone } =
      req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'student',
      erpId,
      roomNumber: roomNumber || '',
      hostelBlock: hostelBlock || '',
      specialization: specialization || null,
      phone: phone || '',
    });

    res.status(201).json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

router.post('/demo-login', async (req, res) => {
  try {
    const { role } = req.body;
    const demoEmailMap = {
      student: 'student@hostelos.in',
      warden: 'warden@hostelos.in',
      staff: 'staff@hostelos.in',
    };

    const targetEmail = demoEmailMap[role];
    if (!targetEmail) {
      return res.status(400).json({ message: 'Invalid demo role. Use student, warden, or staff.' });
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      return res.status(404).json({
        message: 'Demo user not found. Run npm run seed in /server first.',
      });
    }

    res.json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: 'Demo login failed', error: err.message });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
