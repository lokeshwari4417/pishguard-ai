/**
 * Strict URL validation and safe normalization for PhishGuard AI.
 * Treats all submitted URLs as untrusted input.
 * Never opens, fetches, or executes submitted URLs.
 */

const BLOCKED_PROTOCOLS = new Set([
  'javascript:',
  'data:',
  'file:',
  'vbscript:',
  'blob:',
  'about:',
]);

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

const HOSTNAME_LABEL_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

function isValidIPv4(host) {
  const match = host.match(IPV4_RE);
  if (!match) return false;
  return match.slice(1).every((octet) => {
    const n = Number(octet);
    return n >= 0 && n <= 255;
  });
}

function isValidHostname(hostname) {
  if (!hostname || hostname.length > 253) return false;
  if (isValidIPv4(hostname)) return true;
  if (hostname.includes(':')) return true; // IPv6 literal

  // Must contain at least one dot (unless localhost, which we still allow for testing if valid)
  if (!hostname.includes('.')) {
    return false;
  }

  const labels = hostname.split('.');
  if (labels.some((l) => l.length === 0 || !HOSTNAME_LABEL_RE.test(l))) {
    return false;
  }

  const tld = labels[labels.length - 1];
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    return false;
  }

  return true;
}

/**
 * Validate and safely normalize a user-submitted URL string.
 * Returns { valid: boolean, error?: string, normalizedUrl?: string, domain?: string, scheme?: string, isPunycode?: boolean }
 */
export function validateAndNormalizeUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Please enter a valid URL string.' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL input cannot be empty.' };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'URLs cannot contain spaces or line breaks.' };
  }

  if (trimmed.length > 4096) {
    return { valid: false, error: 'URL exceeds the maximum supported length of 4,096 characters.' };
  }

  // Check for blocked or explicit unsupported schemes before adding default scheme
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (schemeMatch) {
    const scheme = `${schemeMatch[1].toLowerCase()}:`;
    if (BLOCKED_PROTOCOLS.has(scheme)) {
      return {
        valid: false,
        error: `Blocked protocol "${scheme}". Only HTTP and HTTPS URLs are supported for security.`,
      };
    }
    if (!ALLOWED_PROTOCOLS.has(scheme)) {
      return {
        valid: false,
        error: `Unsupported protocol "${scheme}". Only http:// and https:// URLs are supported.`,
      };
    }
  }

  const candidate = trimmed.includes('://') ? trimmed : `http://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: 'Malformed URL. Please check the syntax and try again.' };
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    return {
      valid: false,
      error: `Unsupported protocol "${parsed.protocol}". Only http:// and https:// URLs are supported.`,
    };
  }

  const hostname = (parsed.hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!isValidHostname(hostname)) {
    return {
      valid: false,
      error: 'Invalid or malformed hostname. Enter a full domain (e.g., example.com) or valid IP.',
    };
  }

  const isPunycode = hostname.includes('xn--');

  return {
    valid: true,
    submittedUrl: trimmed,
    normalizedUrl: candidate,
    domain: hostname,
    scheme: parsed.protocol.replace(/:$/, ''),
    isPunycode,
    pathname: parsed.pathname || '/',
    search: parsed.search || '',
  };
}
