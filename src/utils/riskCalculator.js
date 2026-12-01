/**
 * Risk Assessment Engine for PhishGuard AI.
 * Separates trained ML model output from heuristic URL indicators.
 * Thresholds are configurable and documented as initial project thresholds.
 */

export const RISK_THRESHOLDS = {
  lowMax: 29,
  mediumMax: 69,
  highMin: 70,
  uncertainBandMin: 0.42,
  uncertainBandMax: 0.58,
  highTreeDisagreementStd: 0.35,
  outOfDistributionUrlLength: 2000,
};

export const ANALYSIS_DISCLAIMER =
  'PhishGuard AI performs URL-based risk analysis. It does not guarantee that a website is safe or malicious. Always verify sensitive websites through trusted sources.';

export function classifyRisk(rawModelScore, stdDev, featureMap) {
  const riskScore = Math.max(0, Math.min(100, Math.round(rawModelScore * 100)));

  const isOutOfDistribution = (featureMap.url_length ?? 0) > RISK_THRESHOLDS.outOfDistributionUrlLength;
  const isNearDecisionBoundary =
    rawModelScore >= RISK_THRESHOLDS.uncertainBandMin &&
    rawModelScore <= RISK_THRESHOLDS.uncertainBandMax;
  const isHighDisagreement = stdDev > RISK_THRESHOLDS.highTreeDisagreementStd;

  if (isOutOfDistribution || isNearDecisionBoundary || isHighDisagreement) {
    return {
      riskScore,
      classification: 'Uncertain',
      reason: isOutOfDistribution
        ? 'URL length exceeds the typical training distribution.'
        : 'Ensemble score lies near the decision boundary with mixed tree votes.',
    };
  }

  if (riskScore <= RISK_THRESHOLDS.lowMax) {
    return { riskScore, classification: 'Low Risk', reason: null };
  }
  if (riskScore <= RISK_THRESHOLDS.mediumMax) {
    return { riskScore, classification: 'Medium Risk', reason: null };
  }
  return { riskScore, classification: 'High Risk', reason: null };
}

export function evaluateIndicators(featureMap, validationInfo) {
  const indicators = [
    {
      id: 'https_usage',
      label: 'HTTPS usage',
      detected: featureMap.is_https === 1,
      statusText: featureMap.is_https === 1 ? 'Detected' : 'Not detected',
      polarity: featureMap.is_https === 1 ? 'safe' : 'warning',
      whyItMatters:
        'HTTPS encrypts traffic in transit, though phishing sites can also obtain free TLS certificates. Absence of HTTPS on sensitive pages is a strong warning sign.',
    },
    {
      id: 'ip_hostname',
      label: 'IP-based hostname',
      detected: featureMap.has_ip_address === 1,
      statusText: featureMap.has_ip_address === 1 ? 'Detected' : 'Not detected',
      polarity: featureMap.has_ip_address === 1 ? 'danger' : 'safe',
      whyItMatters:
        'Legitimate organizations rarely serve public login or banking pages from raw IP addresses; attackers use them to evade domain-based takedowns.',
    },
    {
      id: 'suspicious_keywords',
      label: 'Suspicious keywords',
      detected: featureMap.has_suspicious_keywords === 1,
      statusText: featureMap.has_suspicious_keywords === 1 ? 'Detected' : 'Not detected',
      polarity: featureMap.has_suspicious_keywords === 1 ? 'warning' : 'safe',
      whyItMatters:
        'Words like verify, banking, or password often appear in credential-harvesting URLs, though legitimate portals also use terms like login.',
    },
    {
      id: 'excessive_length',
      label: 'Excessive URL length',
      detected: featureMap.url_length > 75,
      statusText: featureMap.url_length > 75 ? 'Detected' : 'Not detected',
      polarity: featureMap.url_length > 75 ? 'warning' : 'safe',
      whyItMatters:
        'Long URLs are frequently used to obscure the true destination domain or hide encoded redirect parameters.',
    },
    {
      id: 'multiple_subdomains',
      label: 'Multiple subdomains',
      detected: featureMap.num_subdomains >= 2,
      statusText: featureMap.num_subdomains >= 2 ? 'Detected' : 'Not detected',
      polarity: featureMap.num_subdomains >= 2 ? 'warning' : 'safe',
      whyItMatters:
        'Attackers prepend trusted brand names as subdomains (e.g., paypal.login.attacker.example) to deceive users into misreading the root domain.',
    },
    {
      id: 'url_shortener',
      label: 'URL shortening pattern',
      detected: featureMap.is_shortener === 1,
      statusText: featureMap.is_shortener === 1 ? 'Detected' : 'Not detected',
      polarity: featureMap.is_shortener === 1 ? 'warning' : 'safe',
      whyItMatters:
        'URL shorteners conceal the final destination host, preventing inspection of the target domain before clicking.',
    },
    {
      id: 'suspicious_characters',
      label: 'Suspicious characters',
      detected:
        featureMap.has_at_symbol === 1 ||
        featureMap.has_encoded_chars === 1 ||
        featureMap.has_repeated_separators === 1 ||
        featureMap.num_special_chars >= 6,
      statusText:
        featureMap.has_at_symbol === 1 ||
        featureMap.has_encoded_chars === 1 ||
        featureMap.has_repeated_separators === 1 ||
        featureMap.num_special_chars >= 6
          ? 'Detected'
          : 'Not detected',
      polarity:
        featureMap.has_at_symbol === 1 ||
        featureMap.has_encoded_chars === 1 ||
        featureMap.has_repeated_separators === 1 ||
        featureMap.num_special_chars >= 6
          ? 'danger'
          : 'safe',
      whyItMatters:
        'Characters such as @, percent-encoding (%2F), or repeated separators can be abused to obfuscate hostnames or craft misleading redirects.',
    },
  ];

  if (validationInfo?.isPunycode) {
    indicators.push({
      id: 'punycode_idn',
      label: 'Punycode / IDN domain (xn--)',
      detected: true,
      statusText: 'Detected',
      polarity: 'danger',
      whyItMatters:
        'Punycode domains (xn--) represent internationalized characters and are sometimes used in homograph attacks to impersonate well-known brands.',
    });
  }

  return indicators;
}

export function getSecurityRecommendations(classification) {
  const recommendations = {
    'High Risk': {
      en: [
        'Do not enter passwords, OTPs, banking details, or personal information on this page.',
        'Close the link immediately and navigate to the official service by typing its known address directly.',
        'If you already interacted with this link, change your affected passwords and enable two-factor authentication.',
        'Report the suspicious URL to your organization security team or national cybercrime portal.',
      ],
      ta: [
        'இந்த இணையதளத்தில் கடவுச்சொல், OTP, வங்கி விவரங்கள் அல்லது தனிப்பட்ட தகவல்களை உள்ளிட வேண்டாம்.',
        'இந்த இணைப்பை உடனடியாக மூடி, அதிகாரப்பூர்வ இணையதள முகவரியை நேரடியாக தட்டச்சு செய்து செல்லவும்.',
        'ஏற்கனவே தகவல்களை உள்ளிட்டிருந்தால், உடனே கடவுச்சொல்லை மாற்றி இரு-படி சரிபார்ப்பை (2FA) இயக்கவும்.',
        'சந்தேகத்திற்கிடமான இணைப்பை உங்கள் நிறுவன பாதுகாப்பு குழு அல்லது சைபர் குற்றப் புகார் தளத்தில் தெரிவிக்கவும்.',
      ],
    },
    'Medium Risk': {
      en: [
        'Verify the exact root domain carefully before signing in or submitting any form.',
        'Avoid clicking through redirects or shortened links for financial or account-recovery tasks.',
        'Cross-check the website through an official bookmark or trusted search result.',
      ],
      ta: [
        'உள்நுழைவதற்கு அல்லது படிவங்களை நிரப்புவதற்கு முன் முதன்மை டொமைன் பெயரை கவனமாக சரிபார்க்கவும்.',
        'நிதி அல்லது கணக்கு மீட்பு பணிகளுக்கு சுருக்கப்பட்ட இணைப்புகளைப் பயன்படுத்துவதைத் தவிர்க்கவும்.',
        'அதிகாரப்பூர்வ புக்மார்க் அல்லது நம்பகமான தேடல் மூலம் இணையதளத்தை உறுதிப்படுத்தவும்.',
      ],
    },
    'Low Risk': {
      en: [
        'URL structure appears consistent with normal web addresses, but always confirm the brand domain before entering credentials.',
        'Keep your browser updated and use a password manager that auto-fills only on exact matching domains.',
      ],
      ta: [
        'URL அமைப்பு சாதாரணமாகத் தோன்றினாலும், கடவுச்சொல்லை உள்ளிடும் முன் சரியான டொமைனை உறுதிப்படுத்தவும்.',
        'உங்கள் உலாவியை புதுப்பித்து, சரியான டொமைனில் மட்டும் தானாக நிரப்பும் கடவுச்சொல் மேலாளரைப் பயன்படுத்தவும்.',
      ],
    },
    Uncertain: {
      en: [
        'The URL exhibits mixed structural signals or falls outside typical training patterns.',
        'Treat the link with caution and verify the destination through an independent, trusted channel before proceeding.',
      ],
      ta: [
        'இந்த URL கலவையான கட்டமைப்பு அறிகுறிகளைக் கொண்டுள்ளது அல்லது வழக்கமான பயிற்சி மாதிரிகளுக்கு வெளியே உள்ளது.',
        'எச்சரிக்கையுடன் செயல்பட்டு, தொடர்வதற்கு முன் நம்பகமான ஆதாரம் மூலம் இணையதளத்தை உறுதிப்படுத்தவும்.',
      ],
    },
  };

  return recommendations[classification] || recommendations.Uncertain;
}
