import { describe, it, expect } from 'vitest';
import { FEATURE_NAMES, extractFeatures } from '../src/ml/featureExtractor';
import paritySamples from './parity-samples.json';

describe('featureExtractor', () => {
  it('returns 20 numeric features in fixed order', () => {
    const feats = extractFeatures('https://www.example.com/login?id=1');
    expect(feats).toHaveLength(FEATURE_NAMES.length);
    expect(feats.every((v) => typeof v === 'number' && !Number.isNaN(v))).toBe(true);
  });

  it('matches Python feature extraction on real PhiUSIIL test samples', () => {
    for (const sample of paritySamples) {
      const jsFeatures = extractFeatures(sample.url);
      expect(jsFeatures).toEqual(sample.features);
    }
  });
});
