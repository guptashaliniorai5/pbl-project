const fs = require('fs');
const {
  tokenize,
  predictNaiveBayes,
  predictEta,
  trainAndSave,
  MODEL_PATH,
} = require('./trainModel');

let cachedModel = null;

function loadModel() {
  if (cachedModel) return cachedModel;
  if (!fs.existsSync(MODEL_PATH)) {
    cachedModel = trainAndSave();
    return cachedModel;
  }
  cachedModel = JSON.parse(fs.readFileSync(MODEL_PATH, 'utf-8'));
  return cachedModel;
}

const STAFF_ROLE_MAP = {
  Electrical: 'Electrician (Electrical)',
  Plumbing: 'Plumber (Plumbing)',
  'Wi-Fi': 'Network Tech (Wi-Fi)',
  Cleanliness: 'Housekeeping (Cleanliness)',
};

function predictComplaint(text, block = 'Block B', floor = 2, activeTicketsCount = 2) {
  const start = process.hrtime.bigint();
  const model = loadModel();
  const tokens = tokenize(text);

  if (tokens.length === 0) {
    return {
      predictedCategory: 'Cleanliness',
      categoryConfidence: 50.0,
      predictedPriority: 'Medium',
      priorityConfidence: 50.0,
      estimatedResolutionHours: 8.0,
      recommendedStaffRole: STAFF_ROLE_MAP.Cleanliness,
      realTimeSuggestion:
        'Describe the exact symptom (e.g., ceiling fan, MCB trip, Wi-Fi drop, tap leak) for instant AI triage.',
      matchedKeywords: [],
      latencyMs: 1,
    };
  }

  const catResult = predictNaiveBayes(tokens, model.categoryModel, model.vocabularyIdf);
  const priResult = predictNaiveBayes(tokens, model.priorityModel, model.vocabularyIdf);
  const etaHours = predictEta(
    model.etaModel,
    catResult.predicted,
    priResult.predicted,
    Number(floor) || 2,
    Number(activeTicketsCount) || 0
  );

  // Extract top explainable tokens that contributed to the predicted category
  const catLikelihoods = model.categoryModel.likelihoods[catResult.predicted] || {};
  const defaultLL = model.categoryModel.defaultLogLikelihood[catResult.predicted] || -10;
  const uniqueTokens = [...new Set(tokens)];
  const scoredTokens = uniqueTokens
    .filter((t) => model.vocabularyIdf[t] !== undefined)
    .map((t) => ({
      token: t,
      score: (catLikelihoods[t] !== undefined ? catLikelihoods[t] : defaultLL) * model.vocabularyIdf[t],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.token);

  const end = process.hrtime.bigint();
  const latencyMs = Number(((Number(end - start)) / 1e6).toFixed(2));

  return {
    predictedCategory: catResult.predicted,
    categoryConfidence: catResult.confidence,
    predictedPriority: priResult.predicted,
    priorityConfidence: priResult.confidence,
    estimatedResolutionHours: etaHours,
    recommendedStaffRole: STAFF_ROLE_MAP[catResult.predicted] || 'Maintenance Staff',
    realTimeSuggestion:
      model.selfHelpTipsByCategory[catResult.predicted] ||
      'Log the exact room number and availability window for faster technician dispatch.',
    matchedKeywords: scoredTokens,
    block,
    floor: Number(floor) || 2,
    latencyMs,
  };
}

function getFloorFromRoom(roomNumber) {
  const str = String(roomNumber || '').trim();
  const num = parseInt(str, 10);
  if (!Number.isNaN(num) && num >= 100) {
    return Math.floor(num / 100);
  }
  return 1;
}

function getPredictiveMaintenanceInsights(complaintsFromDB = []) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 14);

  const recent = complaintsFromDB.filter((c) => new Date(c.createdAt) >= cutoff);
  const clusters = {};

  for (const c of recent) {
    const floor = getFloorFromRoom(c.roomNumber);
    const key = `${c.hostelBlock}__Floor ${floor}__${c.category}`;
    if (!clusters[key]) {
      clusters[key] = {
        hostelBlock: c.hostelBlock,
        floor,
        category: c.category,
        count: 0,
        openCount: 0,
        criticalCount: 0,
        rooms: new Set(),
        latestAt: c.createdAt,
      };
    }
    const item = clusters[key];
    item.count += 1;
    if (c.status !== 'Resolved') item.openCount += 1;
    if (c.priority === 'Critical' || c.priority === 'High') item.criticalCount += 1;
    item.rooms.add(c.roomNumber);
    if (new Date(c.createdAt) > new Date(item.latestAt)) {
      item.latestAt = c.createdAt;
    }
  }

  const RECOMMENDATION_MAP = {
    'Wi-Fi': 'Audit corridor PoE switch, replace aging patch cables, and rebalance 5GHz channels.',
    Electrical: 'Inspect floor distribution board, tighten neutral busbar, and test voltage stabilizer.',
    Plumbing: 'Check main riser pressure valve, flush floor P-traps, and inspect geyser inlet lines.',
    Cleanliness: 'Increase housekeeping round frequency and schedule deep sanitization for this wing.',
  };

  const alerts = Object.values(clusters)
    .filter((cl) => cl.count >= 3)
    .map((cl) => {
      const riskScore = Math.min(
        99,
        Math.round(cl.count * 16 + cl.criticalCount * 10 + cl.openCount * 8)
      );
      return {
        id: `${cl.hostelBlock}-F${cl.floor}-${cl.category}`,
        hostelBlock: cl.hostelBlock,
        floor: cl.floor,
        category: cl.category,
        incidentCount14d: cl.count,
        openTickets: cl.openCount,
        affectedRooms: [...cl.rooms].sort(),
        riskScore,
        severity: riskScore >= 80 ? 'CRITICAL' : riskScore >= 60 ? 'HIGH' : 'MODERATE',
        recommendation:
          RECOMMENDATION_MAP[cl.category] ||
          'Schedule preventive inspection for the affected wing.',
        latestAt: cl.latestAt,
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore);

  return {
    windowDays: 14,
    totalRecentTickets: recent.length,
    anomaliesDetected: alerts.length,
    alerts,
  };
}

function getMessInsights(menusFromDB = []) {
  const mealStats = [];

  for (const menu of menusFromDB) {
    const byMeal = {};
    for (const r of menu.ratings || []) {
      if (!byMeal[r.mealType]) byMeal[r.mealType] = { sum: 0, count: 0, comments: [] };
      byMeal[r.mealType].sum += r.score;
      byMeal[r.mealType].count += 1;
      if (r.comment) byMeal[r.mealType].comments.push(r.comment);
    }
    for (const [mealType, stat] of Object.entries(byMeal)) {
      mealStats.push({
        day: menu.day,
        mealType,
        dishSummary: menu[mealType],
        averageScore: Number((stat.sum / stat.count).toFixed(2)),
        ratingCount: stat.count,
        sampleComments: stat.comments.slice(0, 2),
      });
    }
  }

  mealStats.sort((a, b) => a.averageScore - b.averageScore);
  const lowestRatedMeal = mealStats[0] || null;
  const highestRatedMeal = mealStats[mealStats.length - 1] || null;

  const suggestions = [];
  if (lowestRatedMeal && lowestRatedMeal.averageScore < 4.3) {
    suggestions.push(
      `Review ${lowestRatedMeal.day} ${lowestRatedMeal.mealType} (${lowestRatedMeal.averageScore}/5): consider portion temperature check or recipe rotation.`
    );
  }
  if (highestRatedMeal) {
    suggestions.push(
      `Replicate ${highestRatedMeal.day} ${highestRatedMeal.mealType} (${highestRatedMeal.averageScore}/5) quality benchmarks across weekday menus.`
    );
  }
  if (suggestions.length === 0) {
    suggestions.push('Collect more student meal ratings to unlock targeted menu optimization.');
  }

  return {
    totalRatedMeals: mealStats.length,
    highestRatedMeal,
    lowestRatedMeal,
    suggestions,
  };
}

function getModelMetrics() {
  const model = loadModel();
  return {
    algorithm: model.algorithm,
    version: model.version,
    ...model.metrics,
  };
}

module.exports = {
  predictComplaint,
  getPredictiveMaintenanceInsights,
  getMessInsights,
  getModelMetrics,
};
