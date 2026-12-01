import { describe, it, expect } from 'vitest';
import {
  classifyRisk,
  evaluateIndicators,
  getSecurityRecommendations,
} from '../src/utils/riskCalculator';

describe('riskCalculator', () => {
  it('classifies Low, Medium, High, and Uncertain boundary scores', () => {
    expect(classifyRisk(0.15, 0.05, { url_length: 30 }).classification).toBe('Low Risk');
    expect(classifyRisk(0.35, 0.05, { url_length: 40 }).classification).toBe('Medium Risk');
    expect(classifyRisk(0.85, 0.05, { url_length: 80 }).classification).toBe('High Risk');

    // Uncertain band [0.42, 0.58]
    expect(classifyRisk(0.5, 0.05, { url_length: 40 }).classification).toBe('Uncertain');
    // High tree disagreement
    expect(classifyRisk(0.2, 0.4, { url_length: 40 }).classification).toBe('Uncertain');
    // Out-of-distribution URL length
    expect(classifyRisk(0.2, 0.05, { url_length: 2500 }).classification).toBe('Uncertain');
  });

  it('evaluates all 7 core heuristic indicators plus Punycode when present', () => {
    const indicators = evaluateIndicators(
      {
        is_https: 0,
        has_ip_address: 1,
        has_suspicious_keywords: 1,
        url_length: 90,
        num_subdomains: 3,
        is_shortener: 1,
        has_at_symbol: 1,
        has_encoded_chars: 0,
        has_repeated_separators: 0,
        num_special_chars: 2,
      },
      { isPunycode: true }
    );

    expect(indicators).toHaveLength(8);
    expect(indicators.find((i) => i.id === 'ip_hostname')?.detected).toBe(true);
    expect(indicators.find((i) => i.id === 'punycode_idn')?.detected).toBe(true);
  });

  it('provides English and Tamil recommendations for every classification', () => {
    for (const cls of ['Low Risk', 'Medium Risk', 'High Risk', 'Uncertain']) {
      const rec = getSecurityRecommendations(cls);
      expect(rec.en.length).toBeGreaterThan(0);
      expect(rec.ta.length).toBeGreaterThan(0);
    }
  });
});
