require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Notice = require('../models/Notice');
const MessMenu = require('../models/MessMenu');
const Room = require('../models/Room');
const GateLog = require('../models/GateLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hostelos';

const daysAgo = (days, hourOffset = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, Math.floor(Math.random() * 50), 0, 0);
  return d;
};

async function seedDatabase() {
  console.log('Connecting to MongoDB:', MONGO_URI);
  await mongoose.connect(MONGO_URI);

  // Clear existing collections
  await Promise.all([
    User.deleteMany({}),
    Complaint.deleteMany({}),
    Notice.deleteMany({}),
    MessMenu.deleteMany({}),
    Room.deleteMany({}),
    GateLog.deleteMany({}),
  ]);
  console.log('Cleared existing collections.');

  const salt = await bcrypt.genSalt(10);
  const demoPasswordHash = await bcrypt.hash('demo123', salt);

  // 1. Seed Users (Demo Student, Demo Warden, 4 Maintenance Staff + extra NIET students)
  const users = await User.insertMany([
    {
      name: 'Aryan Sharma',
      email: 'student@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      erpId: '0261CSDS317',
      roomNumber: '204',
      hostelBlock: 'Block B',
      specialization: null,
      phone: '+91 98712 34001',
    },
    {
      name: 'Dr. Rajeshwar Verma',
      email: 'warden@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'warden',
      erpId: 'NIET-WRD-01',
      roomNumber: 'Warden Quarter 1',
      hostelBlock: 'Block B',
      specialization: null,
      phone: '+91 98110 22334',
    },
    {
      name: 'Ramesh Yadav',
      email: 'staff@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'staff',
      erpId: 'NIET-STF-01',
      roomNumber: 'Staff Bay 1',
      hostelBlock: 'Block B',
      specialization: 'Electrical',
      phone: '+91 98990 11221',
    },
    {
      name: 'Suresh Kumar',
      email: 'plumbing.staff@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'staff',
      erpId: 'NIET-STF-02',
      roomNumber: 'Staff Bay 2',
      hostelBlock: 'Block A',
      specialization: 'Plumbing',
      phone: '+91 98990 11222',
    },
    {
      name: 'Vikram Singh',
      email: 'wifi.staff@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'staff',
      erpId: 'NIET-STF-03',
      roomNumber: 'IT Room',
      hostelBlock: 'Block A',
      specialization: 'Wi-Fi',
      phone: '+91 98990 11223',
    },
    {
      name: 'Mahesh Chauhan',
      email: 'clean.staff@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'staff',
      erpId: 'NIET-STF-04',
      roomNumber: 'Housekeeping Store',
      hostelBlock: 'Block C',
      specialization: 'Cleanliness',
      phone: '+91 98990 11224',
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      erpId: '0261CSDS302',
      roomNumber: '302',
      hostelBlock: 'Block A',
      specialization: null,
      phone: '+91 98712 34002',
    },
    {
      name: 'Rohan Malhotra',
      email: 'rohan.m@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      erpId: '0261CSDS319',
      roomNumber: '304',
      hostelBlock: 'Block B',
      specialization: null,
      phone: '+91 98712 34003',
    },
    {
      name: 'Kabir Gupta',
      email: 'kabir.g@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      erpId: '0261CSAI112',
      roomNumber: '201',
      hostelBlock: 'Block B',
      specialization: null,
      phone: '+91 98712 34004',
    },
    {
      name: 'Ananya Verma',
      email: 'ananya.v@hostelos.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      erpId: '0261CSDS298',
      roomNumber: '306',
      hostelBlock: 'Block C',
      specialization: null,
      phone: '+91 98712 34005',
    },
  ]);

  const demoStudent = users[0];
  const demoWarden = users[1];
  const staffElectrical = users[2];
  const staffPlumbing = users[3];
  const staffWifi = users[4];
  const staffClean = users[5];
  const studentPriya = users[6];
  const studentRohan = users[7];
  const studentKabir = users[8];
  const studentAnanya = users[9];

  const staffByCategory = {
    Electrical: staffElectrical._id,
    Plumbing: staffPlumbing._id,
    'Wi-Fi': staffWifi._id,
    Cleanliness: staffClean._id,
    Other: staffClean._id,
  };

  // 2. Seed 12 Rooms across Blocks A, B, C
  const rooms = await Room.insertMany([
    {
      roomNumber: '101',
      hostelBlock: 'Block A',
      floor: 1,
      capacity: 2,
      occupants: [],
      status: 'Available',
      monthlyFee: 8500,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '102',
      hostelBlock: 'Block A',
      floor: 1,
      capacity: 2,
      occupants: [studentPriya._id],
      status: 'Occupied',
      monthlyFee: 8500,
      feeStatusSummary: { status: 'Paid', paidCount: 1, totalCount: 1, dueAmount: 0 },
    },
    {
      roomNumber: '302',
      hostelBlock: 'Block A',
      floor: 3,
      capacity: 2,
      occupants: [studentPriya._id],
      status: 'Occupied',
      monthlyFee: 9000,
      feeStatusSummary: { status: 'Paid', paidCount: 1, totalCount: 1, dueAmount: 0 },
    },
    {
      roomNumber: '305',
      hostelBlock: 'Block A',
      floor: 3,
      capacity: 3,
      occupants: [],
      status: 'Maintenance',
      monthlyFee: 7800,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '201',
      hostelBlock: 'Block B',
      floor: 2,
      capacity: 2,
      occupants: [studentKabir._id],
      status: 'Occupied',
      monthlyFee: 9000,
      feeStatusSummary: { status: 'Pending', paidCount: 0, totalCount: 1, dueAmount: 9000 },
    },
    {
      roomNumber: '204',
      hostelBlock: 'Block B',
      floor: 2,
      capacity: 2,
      occupants: [demoStudent._id],
      status: 'Occupied',
      monthlyFee: 9000,
      feeStatusSummary: { status: 'Paid', paidCount: 1, totalCount: 1, dueAmount: 0 },
    },
    {
      roomNumber: '208',
      hostelBlock: 'Block B',
      floor: 2,
      capacity: 2,
      occupants: [],
      status: 'Available',
      monthlyFee: 9000,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '304',
      hostelBlock: 'Block B',
      floor: 3,
      capacity: 2,
      occupants: [studentRohan._id],
      status: 'Occupied',
      monthlyFee: 9200,
      feeStatusSummary: { status: 'Partial', paidCount: 1, totalCount: 2, dueAmount: 4600 },
    },
    {
      roomNumber: '308',
      hostelBlock: 'Block B',
      floor: 3,
      capacity: 3,
      occupants: [],
      status: 'Available',
      monthlyFee: 7800,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '104',
      hostelBlock: 'Block C',
      floor: 1,
      capacity: 2,
      occupants: [],
      status: 'Available',
      monthlyFee: 8500,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '206',
      hostelBlock: 'Block C',
      floor: 2,
      capacity: 2,
      occupants: [],
      status: 'Maintenance',
      monthlyFee: 8800,
      feeStatusSummary: { status: 'Vacant', paidCount: 0, totalCount: 0, dueAmount: 0 },
    },
    {
      roomNumber: '306',
      hostelBlock: 'Block C',
      floor: 3,
      capacity: 2,
      occupants: [studentAnanya._id],
      status: 'Occupied',
      monthlyFee: 9000,
      feeStatusSummary: { status: 'Paid', paidCount: 1, totalCount: 1, dueAmount: 0 },
    },
  ]);

  // 3. Seed 32 Realistic Complaints spanning the last 30 days
  // Includes recurring Floor 3 Wi-Fi drops + Block B electrical surges for anomaly detection
  const rawComplaints = [
    // --- Recurring Floor 3 Wi-Fi Drops (8 tickets) ---
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Wi-Fi',
      title: 'Floor 3 Wi-Fi router dropping every 20 minutes',
      description: 'NIET-Hostel-3F SSID disconnects during evening classes and shows no internet.',
      status: 'In Progress',
      priority: 'High',
      daysAgo: 1,
      eta: 4,
      conf: 0.94,
      suggestion: 'Inspect Floor 3 corridor AP-B3 switch uplink and replace PoE injector.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Wi-Fi',
      title: 'Packet loss on 3rd floor Wi-Fi access point',
      description: 'Ping spikes above 600ms on Floor 3 after 8 PM; unable to push Git commits.',
      status: 'Assigned',
      priority: 'High',
      daysAgo: 2,
      eta: 6,
      conf: 0.91,
      suggestion: 'Rebalance 5GHz channels on Floor 3 access points and check DHCP lease pool.',
    },
    {
      studentId: studentAnanya._id,
      roomNumber: '306',
      hostelBlock: 'Block C',
      category: 'Wi-Fi',
      title: 'Floor 3 Wi-Fi authentication timeout',
      description: 'Captive portal fails to load on Floor 3 wing; mobile and laptop both affected.',
      status: 'Submitted',
      priority: 'Critical',
      daysAgo: 3,
      eta: 3,
      conf: 0.95,
      suggestion: 'Restart Floor 3 RADIUS relay and verify fiber patch cable at Block C riser.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Wi-Fi',
      title: 'No signal near Room 304 Floor 3 corner',
      description: 'Wi-Fi drops to 1 bar inside Room 304 whenever corridor door is closed.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 6,
      eta: 8,
      conf: 0.89,
      suggestion: 'Adjust AP-B3 transmit power and verify ceiling mount orientation.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Wi-Fi',
      title: 'Floor 3 router rebooting repeatedly',
      description: 'Access point outside Room 302 blinks red and drops all Floor 3 connections.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 10,
      eta: 5,
      conf: 0.92,
      suggestion: 'Check Floor 3 PoE switch thermal load and firmware version.',
    },
    {
      studentId: studentAnanya._id,
      roomNumber: '306',
      hostelBlock: 'Block C',
      category: 'Wi-Fi',
      title: 'Floor 3 Wi-Fi speed capped below 1 Mbps',
      description: 'Download speed on Floor 3 is unusable for Zoom lectures.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 14,
      eta: 12,
      conf: 0.88,
      suggestion: 'Clear bandwidth-hogging stale sessions on Floor 3 VLAN.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Wi-Fi',
      title: 'Floor 3 DNS resolution failure',
      description: 'Connected to hostel Wi-Fi on 3rd floor but websites fail to resolve.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 19,
      eta: 4,
      conf: 0.93,
      suggestion: 'Verify primary DNS forwarder on Floor 3 distribution switch.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Wi-Fi',
      title: 'Floor 3 Wi-Fi completely down post power cut',
      description: 'After DG changeover, Floor 3 Wi-Fi did not come back online.',
      status: 'Resolved',
      priority: 'Critical',
      daysAgo: 25,
      eta: 2,
      conf: 0.96,
      suggestion: 'Connect Floor 3 network rack to UPS backup line.',
    },

    // --- Recurring Block B Electrical Surges (8 tickets) ---
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Voltage fluctuation and MCB trip in Block B 204',
      description: 'Main MCB trips whenever geyser or laptop charger is plugged in; lights flicker.',
      status: 'In Progress',
      priority: 'Critical',
      daysAgo: 0,
      eta: 2,
      conf: 0.97,
      suggestion: 'Inspect Block B 2nd-floor distribution board and tighten neutral busbar.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Power surge damaged extension board in Block B',
      description: 'Sudden high-voltage surge in Block B caused sparks from wall socket.',
      status: 'Assigned',
      priority: 'Critical',
      daysAgo: 2,
      eta: 3,
      conf: 0.96,
      suggestion: 'Test Block B phase voltage stabilizer and replace charred 16A socket.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Ceiling fan regulator burning smell in Block B',
      description: 'After afternoon power surge, fan regulator in Room 304 is overheating.',
      status: 'Submitted',
      priority: 'High',
      daysAgo: 4,
      eta: 4,
      conf: 0.91,
      suggestion: 'Isolate circuit breaker and replace step regulator with rated capacitor unit.',
    },
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Flickering LED tube light in Block B Room 204',
      description: 'Study desk tube light flickers continuously during evening voltage dips.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 7,
      eta: 6,
      conf: 0.87,
      suggestion: 'Replace LED driver and verify Block B Floor 2 voltage level.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Block B corridor lights tripping after DG switch',
      description: 'Every generator changeover trips Block B Floor 2 corridor breaker.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 11,
      eta: 5,
      conf: 0.92,
      suggestion: 'Inspect Block B changeover contactor timing and surge arrester.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Socket earthing shock in Block B 304',
      description: 'Mild static shock felt on metallic laptop chassis from study table socket.',
      status: 'Resolved',
      priority: 'Critical',
      daysAgo: 16,
      eta: 3,
      conf: 0.95,
      suggestion: 'Measure earth pit resistance for Block B and re-terminate earth wire.',
    },
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'AC/Cooler power point loose in Block B',
      description: '16A power socket is loose and sparks slightly when plug is inserted.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 21,
      eta: 4,
      conf: 0.9,
      suggestion: 'Replace modular 16A socket box in Room 204.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Electrical',
      title: 'Block B main feeder voltage drop at night',
      description: 'Voltage drops below 175V around 10 PM in Block B.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 27,
      eta: 8,
      conf: 0.93,
      suggestion: 'Balance phase load across Block B sub-panels.',
    },

    // --- Plumbing Complaints (6 tickets) ---
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Plumbing',
      title: 'Leaking washbasin tap in Block B 204',
      description: 'Washbasin tap drips continuously even when closed tightly.',
      status: 'Assigned',
      priority: 'Medium',
      daysAgo: 1,
      eta: 12,
      conf: 0.91,
      suggestion: 'Replace ceramic spindle cartridge in Room 204 washbasin tap.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Plumbing',
      title: 'Bathroom floor drain clogged',
      description: 'Water accumulates in bathroom due to slow drain.',
      status: 'In Progress',
      priority: 'High',
      daysAgo: 3,
      eta: 6,
      conf: 0.89,
      suggestion: 'Clear hair/debris trap and flush P-trap with pressurized snake.',
    },
    {
      studentId: studentAnanya._id,
      roomNumber: '306',
      hostelBlock: 'Block C',
      category: 'Plumbing',
      title: 'No hot water in Block C 3rd floor',
      description: 'Solar water heater supply valve seems shut or air-locked.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 8,
      eta: 10,
      conf: 0.86,
      suggestion: 'Bleed air from Block C solar riser line.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Plumbing',
      title: 'Flush tank lever broken',
      description: 'Cistern handle snapped; tank keeps running.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 13,
      eta: 8,
      conf: 0.94,
      suggestion: 'Install replacement flush lever assembly.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Plumbing',
      title: 'Low water pressure in morning hours',
      description: 'Overhead tank pressure drops sharply between 7 AM and 8:30 AM.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 20,
      eta: 18,
      conf: 0.84,
      suggestion: 'Check booster pump float switch on Block B terrace.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Plumbing',
      title: 'Shower head spraying sideways',
      description: 'Hard water scale buildup blocking shower nozzles.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 26,
      eta: 24,
      conf: 0.88,
      suggestion: 'Descale or swap shower head.',
    },

    // --- Cleanliness Complaints (6 tickets) ---
    {
      studentId: studentAnanya._id,
      roomNumber: '306',
      hostelBlock: 'Block C',
      category: 'Cleanliness',
      title: 'Corridor dustbin overflowing near 306',
      description: 'Common corridor bin was not cleared during morning round.',
      status: 'Submitted',
      priority: 'Medium',
      daysAgo: 1,
      eta: 6,
      conf: 0.92,
      suggestion: 'Dispatch Block C housekeeping trolley for immediate bin clearance.',
    },
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Cleanliness',
      title: 'Requesting deep cleaning & pest spray',
      description: 'Saw ants near balcony window sill; need room sanitization.',
      status: 'Assigned',
      priority: 'Low',
      daysAgo: 5,
      eta: 24,
      conf: 0.85,
      suggestion: 'Schedule weekly pest-control spray for Block B Floor 2.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Cleanliness',
      title: 'Washroom floor slippery after mopping',
      description: 'Common washroom floor needs dry mop and disinfectant.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 9,
      eta: 4,
      conf: 0.9,
      suggestion: 'Place caution cone and dry-mop Block B Floor 2 washroom.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Cleanliness',
      title: 'Water cooler area needs cleaning',
      description: 'Algae buildup near Block A 3rd floor water cooler drain tray.',
      status: 'Resolved',
      priority: 'High',
      daysAgo: 15,
      eta: 6,
      conf: 0.91,
      suggestion: 'Scrub cooler drip tray with sanitizer and clear drain.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Cleanliness',
      title: 'Staircase cobwebs and dust',
      description: 'Block B east stairwell needs sweeping.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 22,
      eta: 24,
      conf: 0.83,
      suggestion: 'Include Block B east stairwell in Tuesday deep-clean checklist.',
    },
    {
      studentId: studentAnanya._id,
      roomNumber: '306',
      hostelBlock: 'Block C',
      category: 'Cleanliness',
      title: 'Window mesh clogged with dust',
      description: 'Dust storm left mosquito mesh dirty in Room 306.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 28,
      eta: 24,
      conf: 0.82,
      suggestion: 'Brush and wipe balcony window mesh.',
    },

    // --- Other Complaints (4 tickets) ---
    {
      studentId: demoStudent._id,
      roomNumber: '204',
      hostelBlock: 'Block B',
      category: 'Other',
      title: 'Study chair gas-lift sinking',
      description: 'Ergonomic chair in Room 204 drops down when seated.',
      status: 'Submitted',
      priority: 'Low',
      daysAgo: 2,
      eta: 48,
      conf: 0.8,
      suggestion: 'Log furniture replacement request with hostel storekeeper.',
    },
    {
      studentId: studentKabir._id,
      roomNumber: '201',
      hostelBlock: 'Block B',
      category: 'Other',
      title: 'Cupboard latch misaligned',
      description: 'Almirah door does not lock properly.',
      status: 'Resolved',
      priority: 'Medium',
      daysAgo: 12,
      eta: 18,
      conf: 0.85,
      suggestion: 'Assign carpenter to realign cupboard hinges and latch.',
    },
    {
      studentId: studentRohan._id,
      roomNumber: '304',
      hostelBlock: 'Block B',
      category: 'Other',
      title: 'Mosquito net frame loose on balcony door',
      description: 'Magnetic strip came off the balcony mesh frame.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 18,
      eta: 24,
      conf: 0.81,
      suggestion: 'Re-glue magnetic strip on balcony mesh.',
    },
    {
      studentId: studentPriya._id,
      roomNumber: '302',
      hostelBlock: 'Block A',
      category: 'Other',
      title: 'Room door stopper broken',
      description: 'Rubber bush on main door stopper is missing.',
      status: 'Resolved',
      priority: 'Low',
      daysAgo: 29,
      eta: 24,
      conf: 0.84,
      suggestion: 'Install new heavy-duty floor door stopper.',
    },
  ];

  const complaintsToInsert = rawComplaints.map((c, idx) => {
    const createdAt = daysAgo(c.daysAgo, 9 + (idx % 10));
    const ticketId = `HOS-${String(2026001 + idx)}`;
    const timeline = [
      {
        status: 'Submitted',
        note: 'Complaint logged via HostelOS Student Portal.',
        timestamp: createdAt,
      },
    ];

    let assignedTo = null;
    let resolvedAt = null;

    if (c.status !== 'Submitted') {
      assignedTo = staffByCategory[c.category];
      timeline.push({
        status: 'Assigned',
        note: `Auto-routed to ${c.category} specialist.`,
        timestamp: new Date(createdAt.getTime() + 45 * 60 * 1000),
      });
    }
    if (c.status === 'In Progress' || c.status === 'Resolved') {
      timeline.push({
        status: 'In Progress',
        note: 'Technician inspected site and started repair.',
        timestamp: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000),
      });
    }
    if (c.status === 'Resolved') {
      resolvedAt = new Date(createdAt.getTime() + c.eta * 60 * 60 * 1000);
      timeline.push({
        status: 'Resolved',
        note: 'Issue resolved and verified.',
        timestamp: resolvedAt,
      });
    }

    return {
      ticketId,
      studentId: c.studentId,
      roomNumber: c.roomNumber,
      hostelBlock: c.hostelBlock,
      category: c.category,
      title: c.title,
      description: c.description,
      status: c.status,
      priority: c.priority,
      assignedTo,
      aiPredictedCategory: c.category,
      aiPredictedEtaHours: c.eta,
      aiConfidence: c.conf,
      aiSuggestion: c.suggestion,
      timeline,
      createdAt,
      resolvedAt,
    };
  });

  await Complaint.insertMany(complaintsToInsert);

  // 4. Seed 6 Official Notices
  await Notice.insertMany([
    {
      title: 'Block B Electrical Panel Preventive Maintenance',
      content:
        'Preventive voltage stabilizer servicing for Block B (Floors 1–3) is scheduled tomorrow from 11:00 AM to 12:30 PM. Please unplug heavy appliances and save work before 11:00 AM.',
      category: 'Urgent',
      postedBy: demoWarden._id,
      pinned: true,
      createdAt: daysAgo(0, 9),
    },
    {
      title: 'Floor 3 Wi-Fi Access Point Firmware Upgrade',
      content:
        'IT Support is upgrading PoE switches and access points across Floor 3 (Blocks A, B, C) to resolve intermittent packet drops. Brief 10-minute interruptions may occur tonight at 11:30 PM.',
      category: 'Maintenance',
      postedBy: demoWarden._id,
      pinned: true,
      createdAt: daysAgo(1, 14),
    },
    {
      title: 'Special Sunday Mess Menu & Feedback Drive',
      content:
        'This Sunday lunch features Paneer Butter Masala, Dal Makhani, Jeera Rice, Butter Naan, and Gulab Jamun. Rate your meals directly in HostelOS Mess Hub.',
      category: 'Mess',
      postedBy: demoWarden._id,
      pinned: false,
      createdAt: daysAgo(2, 11),
    },
    {
      title: 'NIET Greater Noida Tech Fest & PBL Showcase',
      content:
        'All hostel residents participating in the B.Tech Innovation & Entrepreneurship PBL Showcase can apply for late-night lab gate pass until 11:00 PM via the Gate Pass tab.',
      category: 'Event',
      postedBy: demoWarden._id,
      pinned: false,
      createdAt: daysAgo(4, 16),
    },
    {
      title: 'Updated Hostel Gate Curfew & Visitor Policy',
      content:
        'Main gate entry closes at 10:00 PM on weekdays and 10:30 PM on weekends. All parent/guardian visitors must be logged at the security desk with valid ID.',
      category: 'Rules',
      postedBy: demoWarden._id,
      pinned: false,
      createdAt: daysAgo(7, 10),
    },
    {
      title: 'Quarterly Hostel Fee & Room Renewal Window',
      content:
        'Students with pending room dues for Q4 are requested to clear balances at the NIET Accounts Portal or verify status under My Room.',
      category: 'Rules',
      postedBy: demoWarden._id,
      pinned: false,
      createdAt: daysAgo(12, 12),
    },
  ]);

  // 5. Seed 7-Day Indian Hostel Mess Menu with Ratings
  const messData = [
    {
      day: 'Monday',
      breakfast: 'Aloo Paratha, Fresh Curd, Mango Pickle, Masala Chai',
      lunch: 'Rajma Masala, Jeera Rice, Mix Veg, Tawa Roti, Boondi Raita, Salad',
      snacks: 'Samosa, Mint Chutney, Ginger Tea',
      dinner: 'Kadhai Paneer, Dal Tadka, Tandoori Roti, Steamed Rice, Sewaiyan',
      ratings: [
        { studentId: demoStudent._id, mealType: 'breakfast', score: 5, comment: 'Crispy parathas!' },
        { studentId: studentPriya._id, mealType: 'lunch', score: 4, comment: 'Rajma was tasty.' },
      ],
    },
    {
      day: 'Tuesday',
      breakfast: 'Poha with Peanuts, Boiled Eggs / Sprouts, Jalebi, Coffee',
      lunch: 'Kadi Pakora, Steamed Rice, Aloo Gobhi, Roti, Papad',
      snacks: 'Bread Pakora, Tomato Ketchup, Tea',
      dinner: 'Chole Bhature / Roti, Green Salad, Masala Chaas',
      ratings: [
        { studentId: studentRohan._id, mealType: 'dinner', score: 5, comment: 'Best Tuesday dinner!' },
      ],
    },
    {
      day: 'Wednesday',
      breakfast: 'Masala Dosa, Sambhar, Coconut Chutney, Filter Coffee',
      lunch: 'Dal Makhani, Veg Pulao, Bhindi Fry, Tawa Roti, Cucumber Raita',
      snacks: 'Veg Maggi, Lemon Iced Tea',
      dinner: 'Matar Paneer, Arhar Dal, Butter Roti, Rice, Fruit Custard',
      ratings: [
        { studentId: demoStudent._id, mealType: 'breakfast', score: 4, comment: 'Good sambhar.' },
        { studentId: studentKabir._id, mealType: 'dinner', score: 4, comment: 'Custard was chilled.' },
      ],
    },
    {
      day: 'Thursday',
      breakfast: 'Paneer Sandwich, Cornflakes & Milk, Banana, Tea',
      lunch: 'Chana Dal, Aloo Jeera, Steamed Rice, Roti, Fryums',
      snacks: 'Aloo Tikki Chaat, Chai',
      dinner: 'Shahi Paneer, Moong Dal, Missi Roti, Jeera Rice, Kheer',
      ratings: [
        { studentId: studentAnanya._id, mealType: 'snacks', score: 5, comment: 'Loved the chaat.' },
      ],
    },
    {
      day: 'Friday',
      breakfast: 'Chole Kulche, Sweet Lassi, Masala Chai',
      lunch: 'Mix Dal, Aloo Matar, Plain Rice, Roti, Onion Salad',
      snacks: 'Veg Spring Roll, Schezwan Dip, Coffee',
      dinner: 'Malai Kofta, Dal Fry, Naan / Roti, Pulao, Rasgulla',
      ratings: [
        { studentId: demoStudent._id, mealType: 'dinner', score: 5, comment: 'Malai Kofta hit the spot.' },
      ],
    },
    {
      day: 'Saturday',
      breakfast: 'Idli Vada, Sambhar, Tomato Chutney, Tea',
      lunch: 'Khichdi / Dal Tadka, Aloo Chokha, Curd, Pickle, Roti',
      snacks: 'Bhel Puri, Nimbu Pani',
      dinner: 'Veg Manchurian, Fried Rice, Hakka Noodles, Hot & Sour Soup',
      ratings: [
        { studentId: studentPriya._id, mealType: 'dinner', score: 4, comment: 'Nice Indo-Chinese night.' },
      ],
    },
    {
      day: 'Sunday',
      breakfast: 'Bedmi Poori, Aloo Sabzi, Halwa, Masala Chai',
      lunch: 'Paneer Butter Masala, Dal Makhani, Jeera Rice, Butter Naan, Gulab Jamun',
      snacks: 'Pasta in Red Sauce, Cold Coffee',
      dinner: 'Palak Paneer, Toor Dal, Tawa Roti, Steamed Rice, Ice Cream',
      ratings: [
        { studentId: demoStudent._id, mealType: 'lunch', score: 5, comment: 'Sunday feast 10/10!' },
        { studentId: studentRohan._id, mealType: 'lunch', score: 5, comment: 'Gulab Jamun was warm.' },
      ],
    },
  ].map((item) => {
    const avg =
      item.ratings.reduce((acc, r) => acc + r.score, 0) / item.ratings.length;
    return {
      ...item,
      averageRating: Number(avg.toFixed(2)),
    };
  });

  await MessMenu.insertMany(messData);

  // 6. Seed 10 Gate Logs
  await GateLog.insertMany([
    {
      studentId: demoStudent._id,
      type: 'Exit',
      visitorName: '',
      purpose: 'Alpha 1 Market — Stationery & Groceries',
      timestamp: daysAgo(0, 17),
      approvedBy: demoWarden._id,
    },
    {
      studentId: demoStudent._id,
      type: 'Entry',
      visitorName: '',
      purpose: 'Returned from Alpha 1 Market',
      timestamp: daysAgo(0, 19),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentPriya._id,
      type: 'Exit',
      visitorName: '',
      purpose: 'NIET Central Library — Late Lab',
      timestamp: daysAgo(1, 18),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentPriya._id,
      type: 'Entry',
      visitorName: '',
      purpose: 'Returned from NIET Central Library',
      timestamp: daysAgo(1, 21),
      approvedBy: demoWarden._id,
    },
    {
      studentId: demoStudent._id,
      type: 'Visitor',
      visitorName: 'Sanjay Sharma (Father)',
      purpose: 'Weekend Parent Visit & Luggage Drop',
      timestamp: daysAgo(2, 11),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentRohan._id,
      type: 'Exit',
      visitorName: '',
      purpose: 'Pari Chowk Metro — Home Weekend',
      timestamp: daysAgo(3, 15),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentRohan._id,
      type: 'Entry',
      visitorName: '',
      purpose: 'Returned from Home',
      timestamp: daysAgo(1, 20),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentKabir._id,
      type: 'Visitor',
      visitorName: 'Amit Gupta (Brother)',
      purpose: 'Delivering Laptop Charger',
      timestamp: daysAgo(4, 13),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentAnanya._id,
      type: 'Exit',
      visitorName: '',
      purpose: 'Knowledge Park III — Hackathon Meet',
      timestamp: daysAgo(5, 10),
      approvedBy: demoWarden._id,
    },
    {
      studentId: studentAnanya._id,
      type: 'Entry',
      visitorName: '',
      purpose: 'Returned from Knowledge Park III',
      timestamp: daysAgo(5, 18),
      approvedBy: demoWarden._id,
    },
  ]);

  console.log('Seed completed successfully:');
  console.log(`- Users: ${users.length}`);
  console.log(`- Rooms: ${rooms.length}`);
  console.log(`- Complaints: ${complaintsToInsert.length}`);
  console.log('- Notices: 6');
  console.log('- MessMenu: 7 days');
  console.log('- GateLogs: 10');
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      mongoose.connection.close();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      mongoose.connection.close();
      process.exit(1);
    });
}

module.exports = seedDatabase;
