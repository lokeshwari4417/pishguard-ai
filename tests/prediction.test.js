import { describe, it, expect } from 'vitest';
import { getModelMetadata, predictRaw } from '../src/ml/phishingModel';
import { analyzeUrl } from '../src/ml/prediction';
import { extractFeatures, FEATURE_NAMES } from '../src/ml/featureExtractor';
import paritySamples from './parity-samples.json';

describe('ML prediction & Python/JS parity', () => {
  it('loads model metadata consistently with 20 features', () => {
    const meta = getModelMetadata();
    expect(meta.featureCount).toBe(FEATURE_NAMES.length);
    expect(meta.featureNames).toEqual(FEATURE_NAMES);
    expect(meta.nEstimators).toBeGreaterThan(0);
  });

  it('matches Python Random Forest probabilities within 1e-4 tolerance', () => {
    for (const sample of paritySamples) {
      const jsFeatures = extractFeatures(sample.url);
      const { score } = predictRaw(jsFeatures);
      expect(Math.abs(score - sample.pythonPhishingScore)).toBeLessThan(1e-4);
    }
  });

  it('rejects invalid feature vectors safely', () => {
    expect(() => predictRaw([1, 2, 3])).toThrow();
    expect(() => predictRaw(new Array(20).fill(Number.NaN))).toThrow();
  });

  it('produces complete end-to-end analysis reports', () => {
    const res = analyzeUrl('https://www.wikipedia.org');
    expect(res.ok).toBe(true);
    expect(res.riskScore).toBeGreaterThanOrEqual(0);
    expect(res.riskScore).toBeLessThanOrEqual(100);
    expect(res.indicators.length).toBeGreaterThanOrEqual(7);
    expect(res.contributions.length).toBe(20);
    expect(res.disclaimer).toContain('PhishGuard AI performs URL-based risk analysis');
  });
});
