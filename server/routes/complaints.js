const express = require('express');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/auth');
const { predictComplaint } = require('../ml/inference');

const router = express.Router();

router.get('/staff-list', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' }).select('name specialization phone email');
    res.json({ staff });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load staff list', error: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.role === 'staff') {
      filter.$or = [
        { assignedTo: req.user._id },
        { category: req.user.specialization },
      ];
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.block) filter.hostelBlock = req.query.block;

    const complaints = await Complaint.find(filter)
      .populate('studentId', 'name erpId roomNumber hostelBlock phone')
      .populate('assignedTo', 'name specialization phone email')
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, roomNumber, hostelBlock, priority } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const resolvedRoom = roomNumber || req.user.roomNumber || '204';
    const resolvedBlock = hostelBlock || req.user.hostelBlock || 'Block B';
    const floorNum = Math.floor(parseInt(resolvedRoom, 10) / 100) || 2;
    const activeCount = await Complaint.countDocuments({ status: { $ne: 'Resolved' } });

    const ai = predictComplaint(`${title} ${description}`, resolvedBlock, floorNum, activeCount);
    const ticketId = `HOS-${Date.now().toString().slice(-7)}`;

    const complaint = await Complaint.create({
      ticketId,
      studentId: req.user._id,
      roomNumber: resolvedRoom,
      hostelBlock: resolvedBlock,
      category: category || ai.predictedCategory,
      title,
      description,
      status: 'Submitted',
      priority: priority || ai.predictedPriority,
      aiPredictedCategory: ai.predictedCategory,
      aiPredictedEtaHours: ai.estimatedResolutionHours,
      aiConfidence: Number((ai.categoryConfidence / 100).toFixed(2)),
      aiSuggestion: ai.realTimeSuggestion,
      timeline: [
        {
          status: 'Submitted',
          note: 'Complaint logged via HostelOS Portal.',
          timestamp: new Date(),
        },
      ],
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('studentId', 'name erpId roomNumber hostelBlock')
      .populate('assignedTo', 'name specialization phone');

    res.status(201).json({ complaint: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create complaint', error: err.message });
  }
});

router.patch('/:id/assign', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const { staffId } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    let staffMember = null;
    if (staffId) {
      staffMember = await User.findById(staffId);
    } else {
      staffMember = await User.findOne({
        role: 'staff',
        specialization: complaint.category,
      });
    }

    if (!staffMember) {
      return res.status(404).json({ message: 'Matching maintenance staff not found' });
    }

    complaint.assignedTo = staffMember._id;
    complaint.status = 'Assigned';
    complaint.timeline.push({
      status: 'Assigned',
      note: `Assigned to ${staffMember.name} (${staffMember.specialization || 'Staff'}) by ${req.user.name}.`,
      timestamp: new Date(),
    });

    await complaint.save();
    const populated = await Complaint.findById(complaint._id)
      .populate('studentId', 'name erpId roomNumber hostelBlock')
      .populate('assignedTo', 'name specialization phone');

    res.json({ complaint: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to assign complaint', error: err.message });
  }
});

router.patch('/:id/status', protect, authorizeRoles('warden', 'staff', 'admin'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const allowed = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid complaint status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    }
    complaint.timeline.push({
      status,
      note: note || `Status updated to ${status} by ${req.user.name}.`,
      timestamp: new Date(),
    });

    await complaint.save();
    const populated = await Complaint.findById(complaint._id)
      .populate('studentId', 'name erpId roomNumber hostelBlock')
      .populate('assignedTo', 'name specialization phone');

    res.json({ complaint: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
});

router.delete('/:id', protect, authorizeRoles('warden', 'admin'), async (req, res) => {
  try {
    const deleted = await Complaint.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete complaint', error: err.message });
  }
});

module.exports = router;
