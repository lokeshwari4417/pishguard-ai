import modelData from './phishingModel.json';
import modelMetadata from './modelMetadata.json';

/**
 * Evaluate a single exported Decision Tree on a feature vector.
 */
function evaluateTree(tree, features) {
  let node = 0;
  const { childrenLeft, childrenRight, feature, threshold, prob } = tree;

  // Guard against malformed tree cycles
  let steps = 0;
  const maxSteps = prob.length;
  while (childrenLeft[node] !== -1 && steps < maxSteps) {
    const featIdx = feature[node];
    const featVal = features[featIdx];
    if (featVal <= threshold[node]) {
      node = childrenLeft[node];
    } else {
      node = childrenRight[node];
    }
    steps += 1;
  }

  return prob[node] ?? 0.5;
}

/**
 * Validate feature vector and run Random Forest ensemble inference.
 * Returns { score: number (0..1), treeScores: number[], stdDev: number }.
 */
export function predictRaw(features, customModel = modelData) {
  if (!customModel || !Array.isArray(customModel.trees) || customModel.trees.length === 0) {
    throw new Error('Exported Random Forest model is unavailable or corrupted.');
  }

  const expectedCount = customModel.featureNames?.length ?? 20;
  if (!Array.isArray(features) || features.length !== expectedCount) {
    throw new Error(`Invalid feature vector: expected ${expectedCount} numeric features.`);
  }

  for (let i = 0; i < features.length; i += 1) {
    if (typeof features[i] !== 'number' || Number.isNaN(features[i]) || !Number.isFinite(features[i])) {
      throw new Error(`Invalid feature value at index ${i}.`);
    }
  }

  const treeScores = customModel.trees.map((tree) => evaluateTree(tree, features));
  const sum = treeScores.reduce((acc, val) => acc + val, 0);
  const meanScore = sum / treeScores.length;

  const variance =
    treeScores.reduce((acc, val) => acc + (val - meanScore) ** 2, 0) / treeScores.length;
  const stdDev = Math.sqrt(variance);

  return {
    score: meanScore,
    treeScores,
    stdDev,
  };
}

/**
 * Controlled feature perturbation (baseline-ablation) for local Explainable AI.
 * Measures how changing each feature toward a neutral/benign baseline alters
 * the Random Forest ensemble output for this specific URL.
 */
export function explainPredictionByPerturbation(features, baseScore, featureNames = modelMetadata.featureNames) {
  // Neutral/benign reference baseline values for each of the 20 features
  const benignBaseline = [
    28, // url_length
    16, // hostname_length
    2,  // num_dots
    1,  // num_subdomains
    0,  // num_hyphens_hostname
    0,  // num_digits_hostname
    0,  // num_special_chars
    0,  // has_at_symbol
    0,  // has_ip_address
    1,  // is_https
    0,  // has_suspicious_keywords
    0,  // num_suspicious_keywords
    0,  // is_shortener
    0,  // has_encoded_chars
    0,  // excessive_path_depth
    0,  // has_unusual_port
    0,  // has_repeated_separators
    0,  // has_suspicious_hostname
    0,  // has_query_params
    0,  // query_length
  ];

  const contributions = [];
  for (let i = 0; i < features.length; i += 1) {
    if (features[i] === benignBaseline[i]) {
      contributions.push({
        feature: featureNames[i],
        value: features[i],
        baseline: benignBaseline[i],
        delta: 0,
      });
      continue;
    }

    const perturbed = [...features];
    perturbed[i] = benignBaseline[i];
    const { score: perturbedScore } = predictRaw(perturbed);
    // Positive delta means the current feature value pushed the score UP (more phishing-like)
    const delta = baseScore - perturbedScore;
    contributions.push({
      feature: featureNames[i],
      value: features[i],
      baseline: benignBaseline[i],
      delta: Number(delta.toFixed(4)),
    });
  }

  return contributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export function getModelMetadata() {
  return modelMetadata;
}
