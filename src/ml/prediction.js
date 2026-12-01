import { FEATURE_LABELS, FEATURE_NAMES, extractFeatureMap, extractFeatures } from '../ml/featureExtractor';
import { explainPredictionByPerturbation, getModelMetadata, predictRaw } from './phishingModel';
import { validateAndNormalizeUrl } from '../utils/urlValidator';
import {
  ANALYSIS_DISCLAIMER,
  classifyRisk,
  evaluateIndicators,
  getSecurityRecommendations,
} from '../utils/riskCalculator';

/**
 * End-to-end browser-based URL phishing analysis pipeline:
 * Validate -> Normalize -> Extract Features -> Random Forest Inference ->
 * Risk Classification -> Perturbation XAI -> Detailed Report Object.
 */
export function analyzeUrl(rawUrl) {
  const validation = validateAndNormalizeUrl(rawUrl);
  if (!validation.valid) {
    return {
      ok: false,
      error: validation.error,
    };
  }

  const features = extractFeatures(validation.normalizedUrl);
  const featureMap = extractFeatureMap(validation.normalizedUrl);
  const { score, treeScores, stdDev } = predictRaw(features);
  const { riskScore, classification, reason } = classifyRisk(score, stdDev, featureMap);

  // Confidence metric based on ensemble tree consensus (1 - 2 * stdDev, clamped 0..100%)
  const consensusConfidence = Math.max(0, Math.min(100, Math.round((1 - stdDev * 2) * 100)));

  const indicators = evaluateIndicators(featureMap, validation);
  const suspiciousIndicators = indicators.filter((ind) => ind.polarity !== 'safe');
  const safeIndicators = indicators.filter((ind) => ind.polarity === 'safe');

  const contributions = explainPredictionByPerturbation(features, score, FEATURE_NAMES).map((item) => ({
    ...item,
    label: FEATURE_LABELS[item.feature] || item.feature,
  }));

  const topDrivers = contributions.filter((c) => Math.abs(c.delta) >= 0.01).slice(0, 5);

  const modelPredictionLabel = score >= 0.5 ? 'Phishing Pattern' : 'Legitimate Pattern';
  const explanationParts = [
    `The exported Random Forest ensemble (${treeScores.length} decision trees) produced a raw model score of ${score.toFixed(3)} (${modelPredictionLabel}) with ${consensusConfidence}% tree consensus.`,
  ];

  if (reason) {
    explanationParts.push(`Classification note: ${reason}`);
  }

  if (topDrivers.length > 0) {
    const driverText = topDrivers
      .map((d) => {
        const direction = d.delta > 0 ? 'increased risk' : 'reduced risk';
        return `${d.label} (${d.value}) ${direction} by ${Math.abs(d.delta * 100).toFixed(1)} pts`;
      })
      .join('; ');
    explanationParts.push(`Key local perturbation drivers: ${driverText}.`);
  }

  const metadata = getModelMetadata();

  return {
    ok: true,
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    submittedUrl: validation.submittedUrl,
    normalizedUrl: validation.normalizedUrl,
    domain: validation.domain,
    scheme: validation.scheme,
    isPunycode: validation.isPunycode,
    riskScore,
    classification,
    modelPrediction: modelPredictionLabel,
    rawModelScore: Number(score.toFixed(4)),
    modelConfidence: consensusConfidence,
    treeCount: treeScores.length,
    modelVersion: metadata.version,
    features: FEATURE_NAMES.map((name, idx) => ({
      name,
      label: FEATURE_LABELS[name] || name,
      value: features[idx],
    })),
    featureMap,
    indicators,
    suspiciousIndicators,
    safeIndicators,
    contributions,
    explanation: explanationParts.join(' '),
    recommendations: getSecurityRecommendations(classification),
    disclaimer: ANALYSIS_DISCLAIMER,
  };
}
