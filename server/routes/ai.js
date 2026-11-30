const express = require('express');
const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const MessMenu = require('../models/MessMenu');
const {
  predictComplaint,
  getPredictiveMaintenanceInsights,
  getMessInsights,
  getModelMetrics,
} = require('../ml/inference');

const router = express.Router();

// Real-time debounced triage prediction (open for both Landing Page Sandbox & Student Dashboard)
router.post('/triage', async (req, res) => {
  try {
    const { text, block, floor } = req.body;
    let activeTicketsCount = 2;
    if (mongoose.connection.readyState === 1) {
      activeTicketsCount = await Complaint.countDocuments({ status: { $ne: 'Resolved' } });
    }

    const prediction = predictComplaint(text || '', block || 'Block B', floor || 2, activeTicketsCount);
    res.json({ prediction });
  } catch (err) {
    res.status(500).json({ message: 'AI triage failed', error: err.message });
  }
});

// Predictive maintenance radar + mess advisor + ML model metrics
router.get('/insights', async (req, res) => {
  try {
    const [complaints, menus] = await Promise.all([
      Complaint.find({}).lean(),
      MessMenu.find({}).lean(),
    ]);

    const maintenance = getPredictiveMaintenanceInsights(complaints);
    const mess = getMessInsights(menus);
    const modelMetrics = getModelMetrics();

    res.json({
      maintenance,
      mess,
      modelMetrics,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate AI insights', error: err.message });
  }
});

module.exports = router;
