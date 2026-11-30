const fs = require('fs');
const path = require('path');
const { generateDataset, OUTPUT_PATH: DATA_PATH } = require('./datasetGenerator');

const MODEL_PATH = path.join(__dirname, 'trained_model.json');

const STOPWORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'a', 'an', 'and', 'or', 'to', 'for', 'my',
  'our', 'this', 'that', 'with', 'from', 'on', 'it', 'not', 'are', 'was',
  'has', 'have', 'be', 'been', 'very', 'since', 'after', 'when', 'please',
  'kindly', 'near', 'into', 'onto', 'by', 'as', 'also', 'all', 'its', 'wing',
  'hostel', 'room', 'block', 'floor',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && !STOPWORDS.has(tok));
}

function shuffleWithSeed(arr, seed = 15) {
  const copy = [...arr];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildVocabularyAndIdf(docsTokens) {
  const df = {};
  const N = docsTokens.length;
  for (const tokens of docsTokens) {
    const unique = new Set(tokens);
    for (const t of unique) {
      df[t] = (df[t] || 0) + 1;
    }
  }
  const idf = {};
  for (const [term, count] of Object.entries(df)) {
    idf[term] = Math.log((N + 1) / (count + 1)) + 1;
  }
  return idf;
}

function computeTfIdf(tokens, idf) {
  const tf = {};
  for (const t of tokens) {
    if (idf[t] !== undefined) {
      tf[t] = (tf[t] || 0) + 1;
    }
  }
  const vec = {};
  const len = tokens.length || 1;
  for (const [t, count] of Object.entries(tf)) {
    vec[t] = (count / len) * idf[t];
  }
  return vec;
}

function trainNaiveBayes(trainRecords, targetField, idf, alpha = 1.0) {
  const classes = [...new Set(trainRecords.map((r) => r[targetField]))].sort();
  const vocabTerms = Object.keys(idf);
  const V = vocabTerms.length;
  const N = trainRecords.length;

  const classCounts = {};
  const termWeightSums = {};
  const classTotalWeights = {};

  for (const c of classes) {
    classCounts[c] = 0;
    termWeightSums[c] = {};
    classTotalWeights[c] = 0;
  }

  for (const rec of trainRecords) {
    const c = rec[targetField];
    classCounts[c] += 1;
    const vec = computeTfIdf(rec._tokens, idf);
    for (const [term, weight] of Object.entries(vec)) {
      termWeightSums[c][term] = (termWeightSums[c][term] || 0) + weight;
      classTotalWeights[c] += weight;
    }
  }

  const priors = {};
  const likelihoods = {};
  const defaultLogLikelihood = {};

  for (const c of classes) {
    priors[c] = Math.log(classCounts[c] / N);
    likelihoods[c] = {};
    const denom = classTotalWeights[c] + alpha * V;
    defaultLogLikelihood[c] = Math.log(alpha / denom);
    for (const term of vocabTerms) {
      const w = termWeightSums[c][term] || 0;
      if (w > 0) {
        likelihoods[c][term] = Math.log((w + alpha) / denom);
      }
    }
  }

  return { classes, priors, likelihoods, defaultLogLikelihood };
}

function predictNaiveBayes(tokens, model, idf) {
  const vec = computeTfIdf(tokens, idf);
  const logProbs = {};

  for (const c of model.classes) {
    let score = model.priors[c];
    for (const [term, weight] of Object.entries(vec)) {
      const ll =
        model.likelihoods[c][term] !== undefined
          ? model.likelihoods[c][term]
          : model.defaultLogLikelihood[c];
      score += weight * ll;
    }
    logProbs[c] = score;
  }

  const maxLog = Math.max(...Object.values(logProbs));
  const exps = {};
  let sumExp = 0;
  for (const c of model.classes) {
    const e = Math.exp(logProbs[c] - maxLog);
    exps[c] = e;
    sumExp += e;
  }

  let bestClass = model.classes[0];
  let bestProb = -1;
  for (const c of model.classes) {
    const prob = exps[c] / sumExp;
    if (prob > bestProb) {
      bestProb = prob;
      bestClass = c;
    }
  }

  return {
    predicted: bestClass,
    confidence: Number((bestProb * 100).toFixed(1)),
  };
}

// Feature builder for ETA Ridge Regression
const ETA_CATEGORIES = ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleanliness'];
const ETA_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

function buildEtaFeatures(category, priority, floor = 2, activeStaffLoad = 2) {
  const feats = [1]; // bias
  for (const c of ETA_CATEGORIES) feats.push(category === c ? 1 : 0);
  for (const p of ETA_PRIORITIES) feats.push(priority === p ? 1 : 0);
  feats.push(Number(floor || 2) / 3);
  feats.push(Math.min(Number(activeStaffLoad || 0), 15) / 10);
  return feats;
}

function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) {
        maxRow = row;
      }
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];

    const pivot = M[col][col] || 1e-8;
    for (let j = col; j <= n; j++) M[col][j] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const factor = M[row][col];
        for (let j = col; j <= n; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }
  }
  return M.map((row) => row[n]);
}

function trainRidgeRegression(trainRecords, lambda = 0.5) {
  const sampleX = buildEtaFeatures('Electrical', 'High', 2, 2);
  const d = sampleX.length;

  const XtX = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty = Array(d).fill(0);

  for (let i = 0; i < trainRecords.length; i++) {
    const rec = trainRecords[i];
    const simulatedLoad = i % 5; // 0..4 active tickets
    const x = buildEtaFeatures(rec.category, rec.priority, rec.floor, simulatedLoad);
    const y = rec.resolutionHours + simulatedLoad * 0.45;

    for (let r = 0; r < d; r++) {
      Xty[r] += x[r] * y;
      for (let c = 0; c < d; c++) {
        XtX[r][c] += x[r] * x[c];
      }
    }
  }

  for (let i = 1; i < d; i++) {
    XtX[i][i] += lambda;
  }

  const weights = solveLinearSystem(XtX, Xty);
  return {
    featureNames: [
      'bias',
      ...ETA_CATEGORIES.map((c) => `cat_${c}`),
      ...ETA_PRIORITIES.map((p) => `pri_${p}`),
      'floor_norm',
      'staff_load_norm',
    ],
    weights: weights.map((w) => Number(w.toFixed(6))),
    ridgeLambda: lambda,
  };
}

function predictEta(etaModel, category, priority, floor, activeStaffLoad = 2) {
  const x = buildEtaFeatures(category, priority, floor, activeStaffLoad);
  const raw = x.reduce((sum, val, idx) => sum + val * etaModel.weights[idx], 0);
  return Number(Math.max(1, raw).toFixed(1));
}

function trainAndSave() {
  const rawRecords = fs.existsSync(DATA_PATH)
    ? JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'))
    : generateDataset(600);

  const enriched = rawRecords.map((r) => ({
    ...r,
    _tokens: tokenize(r.text),
  }));

  const shuffled = shuffleWithSeed(enriched, 2026);
  const splitIdx = Math.floor(shuffled.length * 0.8);
  const trainSet = shuffled.slice(0, splitIdx);
  const testSet = shuffled.slice(splitIdx);

  const idf = buildVocabularyAndIdf(trainSet.map((r) => r._tokens));
  const categoryModel = trainNaiveBayes(trainSet, 'category', idf, 1.0);
  const priorityModel = trainNaiveBayes(trainSet, 'priority', idf, 1.0);
  const etaModel = trainRidgeRegression(trainSet, 0.5);

  // Evaluate on 20% holdout test set
  let catCorrect = 0;
  let priCorrect = 0;
  let totalAbsErr = 0;

  for (const rec of testSet) {
    const catPred = predictNaiveBayes(rec._tokens, categoryModel, idf);
    const priPred = predictNaiveBayes(rec._tokens, priorityModel, idf);
    const etaPred = predictEta(etaModel, rec.category, rec.priority, rec.floor, 0);

    if (catPred.predicted === rec.category) catCorrect++;
    if (priPred.predicted === rec.priority) priCorrect++;
    totalAbsErr += Math.abs(etaPred - rec.resolutionHours);
  }

  const categoryAccuracy = Number(((catCorrect / testSet.length) * 100).toFixed(2));
  const priorityAccuracy = Number(((priCorrect / testSet.length) * 100).toFixed(2));
  const etaMAE = Number((totalAbsErr / testSet.length).toFixed(2));

  const selfHelpTipsByCategory = {};
  for (const rec of rawRecords) {
    if (!selfHelpTipsByCategory[rec.category]) {
      selfHelpTipsByCategory[rec.category] = rec.selfHelpTip;
    }
  }

  const artifact = {
    version: '1.0.0',
    algorithm: 'TF-IDF + Multinomial Naive Bayes (Laplace) + Ridge Regression',
    vocabularyIdf: idf,
    categoryModel,
    priorityModel,
    etaModel,
    selfHelpTipsByCategory,
    metrics: {
      categoryAccuracy,
      priorityAccuracy,
      etaMAE,
      trainingSamples: trainSet.length,
      testSamples: testSet.length,
      vocabularySize: Object.keys(idf).length,
      trainedAt: new Date().toISOString(),
    },
  };

  fs.writeFileSync(MODEL_PATH, JSON.stringify(artifact, null, 2), 'utf-8');

  console.log('=== HostelOS ML Training Complete ===');
  console.log(`Training Samples : ${trainSet.length}`);
  console.log(`Test Samples     : ${testSet.length}`);
  console.log(`Vocabulary Size  : ${Object.keys(idf).length} tokens`);
  console.log(`Category Accuracy: ${categoryAccuracy}%`);
  console.log(`Priority Accuracy: ${priorityAccuracy}%`);
  console.log(`ETA MAE          : ${etaMAE} hours`);
  console.log(`Artifact Saved   : ${MODEL_PATH}`);

  return artifact;
}

if (require.main === module) {
  trainAndSave();
}

module.exports = {
  tokenize,
  predictNaiveBayes,
  predictEta,
  trainAndSave,
  MODEL_PATH,
};
