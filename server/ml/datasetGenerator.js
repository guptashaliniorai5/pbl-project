const fs = require('fs');
const path = require('path');

const OUTPUT_PATH = path.join(__dirname, 'hostel_training_data.json');

// Deterministic PRNG for reproducible dataset generation
function createRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const TEMPLATES = {
  Electrical: [
    {
      phrases: [
        'ceiling fan capacitor burnt and spinning very slowly',
        'ceiling fan making loud humming noise and not rotating',
        'wall socket sparking when laptop charger is plugged in',
        'main MCB tripping repeatedly every 10 minutes',
        'voltage surge damaged power strip and lights flickering',
        'exam week power outage in wing lights completely dead',
        'LED tube light flickering continuously above study desk',
        '16A geyser power socket overheating and smelling burnt',
        'earthing shock felt on metallic laptop body from socket',
        'corridor emergency light and switchboard dead after DG changeover',
      ],
      priorities: ['Critical', 'High', 'Medium'],
      baseHours: { Critical: 2.5, High: 4.5, Medium: 7.5, Low: 14 },
      tip: 'Turn off the room MCB immediately if you notice sparks or a burning smell; avoid plugging in high-wattage appliances.',
    },
  ],
  Plumbing: [
    {
      phrases: [
        'geyser pipe leaking hot water continuously near bathroom wall',
        'washroom floor drain completely clogged with standing water',
        'washbasin tap dripping nonstop even after tightening',
        'toilet flush tank lever broken and water running wastefully',
        'overhead tank water pressure extremely low during morning hours',
        'bathroom shower head choked with hard water scale',
        'water cooler drain pipe overflowing into corridor',
        'sink trap leaking dirty water onto bathroom tiles',
        'solar hot water supply line air-locked no warm water',
        'jet spray hose burst and spraying water near commode',
      ],
      priorities: ['Critical', 'High', 'Medium', 'Low'],
      baseHours: { Critical: 3.0, High: 6.0, Medium: 10.0, Low: 18 },
      tip: 'Close the local angle valve under the washbasin or geyser inlet to stop water wastage until the plumber arrives.',
    },
  ],
  'Wi-Fi': [
    {
      phrases: [
        'router packet loss above 40 percent during online exam',
        'hostel Wi-Fi SSID disconnecting every 15 minutes',
        'no internet access after connecting to NIET hostel Wi-Fi',
        'captive portal login page timing out on laptop and phone',
        'corridor access point blinking red and rebooting',
        'extremely slow Wi-Fi speed under 1 Mbps in evening',
        'DNS resolution failing on Floor 3 wireless network',
        'Wi-Fi signal drops to zero whenever room door is closed',
        'LAN wall port dead and wireless authentication failing',
        'ping spikes above 700ms during evening coding lab',
      ],
      priorities: ['Critical', 'High', 'Medium', 'Low'],
      baseHours: { Critical: 2.0, High: 4.0, Medium: 7.0, Low: 12 },
      tip: 'Forget and reconnect to the hostel SSID, test both 2.4GHz and 5GHz bands, and note your room AP MAC or corridor number.',
    },
  ],
  Cleanliness: [
    {
      phrases: [
        'corridor dustbin overflowing with garbage since yesterday',
        'common washroom floor dirty and needs disinfectant mopping',
        'room pest control spray needed for ants near balcony',
        'staircase landing full of dust and cobwebs',
        'water cooler tray has algae buildup and bad odor',
        'bathroom exhaust vent clogged with dust and lint',
        'stray garbage bags left outside wing entrance',
        'balcony window mesh covered in heavy dust storm dirt',
        'sanitization required in washroom after plumbing repair',
        'sweeping and mopping missed on our wing this morning',
      ],
      priorities: ['High', 'Medium', 'Low'],
      baseHours: { Critical: 3.0, High: 5.0, Medium: 8.5, Low: 16 },
      tip: 'Keep wet waste tied in a sealed bag and avoid placing bins directly in front of fire exit corridors.',
    },
  ],
};

const BLOCKS = ['Block A', 'Block B', 'Block C'];
const FLOORS = [1, 2, 3];
const CONTEXT_PREFIXES = [
  'Urgent issue:',
  'Since last night,',
  'During exam preparation,',
  'In our hostel wing,',
  'Please check:',
  'Recurring problem:',
  'Today morning,',
  'After power cut,',
  'Near room entrance,',
  'Needs attention:',
];
const CONTEXT_SUFFIXES = [
  'affecting study schedule.',
  'happening repeatedly this week.',
  'causing inconvenience to roommates.',
  'needs quick repair before night.',
  'reported by multiple students.',
  'getting worse since yesterday.',
  'especially during evening hours.',
  'please assign technician soon.',
];

const URGENCY_CUES = {
  Critical: ['urgent emergency', 'danger sparks', 'exam tomorrow', 'completely dead', 'flooding'],
  High: ['affecting classes', 'since yesterday', 'recurring fault', 'broken'],
  Medium: ['intermittent issue', 'slow', 'minor leak', 'needs check'],
  Low: ['routine maintenance', 'whenever available', 'cosmetic dust', 'minor'],
};

function generateDataset(count = 600) {
  const rng = createRng(2026015);
  const categories = Object.keys(TEMPLATES);
  const records = [];

  for (let i = 0; i < count; i++) {
    const category = categories[i % categories.length];
    const spec = TEMPLATES[category][0];
    const phrase = spec.phrases[Math.floor(rng() * spec.phrases.length)];
    const priority = spec.priorities[Math.floor(rng() * spec.priorities.length)];
    const block = BLOCKS[Math.floor(rng() * BLOCKS.length)];
    const floor = FLOORS[Math.floor(rng() * FLOORS.length)];
    const prefix = CONTEXT_PREFIXES[Math.floor(rng() * CONTEXT_PREFIXES.length)];
    const suffix = CONTEXT_SUFFIXES[Math.floor(rng() * CONTEXT_SUFFIXES.length)];
    const cueList = URGENCY_CUES[priority];
    const cue = cueList[Math.floor(rng() * cueList.length)];

    const text = `${prefix} ${phrase} in ${block} floor ${floor} (${cue}), ${suffix}`;

    const base = spec.baseHours[priority] || 8;
    const floorPenalty = (floor - 1) * 0.6;
    const noise = (rng() - 0.5) * 1.6;
    const resolutionHours = Number(Math.max(1, base + floorPenalty + noise).toFixed(1));

    records.push({
      text,
      block,
      floor,
      category,
      priority,
      resolutionHours,
      selfHelpTip: spec.tip,
    });
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(records, null, 2), 'utf-8');
  return records;
}

if (require.main === module) {
  const records = generateDataset(600);
  console.log(`Generated ${records.length} hostel complaint training records at ${OUTPUT_PATH}`);
}

module.exports = { generateDataset, OUTPUT_PATH };
