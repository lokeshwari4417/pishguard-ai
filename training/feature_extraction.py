"""
Deterministic URL-only feature extraction for PhishGuard AI.
Every feature here is replicated identically in src/ml/featureExtractor.js
so Python training and browser-based JavaScript inference produce exact parity.
"""

import re
from urllib.parse import urlparse

FEATURE_NAMES = [
    "url_length",
    "hostname_length",
    "num_dots",
    "num_subdomains",
    "num_hyphens_hostname",
    "num_digits_hostname",
    "num_special_chars",
    "has_at_symbol",
    "has_ip_address",
    "is_https",
    "has_suspicious_keywords",
    "num_suspicious_keywords",
    "is_shortener",
    "has_encoded_chars",
    "excessive_path_depth",
    "has_unusual_port",
    "has_repeated_separators",
    "has_suspicious_hostname",
    "has_query_params",
    "query_length",
]

SUSPICIOUS_KEYWORDS = (
    "login",
    "signin",
    "verify",
    "secure",
    "account",
    "update",
    "banking",
    "paypal",
    "confirm",
    "password",
    "credential",
    "wallet",
    "suspend",
    "unlock",
    "webscr",
    "ebayisapi",
    "auth",
    "billing",
    "recover",
    "support",
)

URL_SHORTENERS = frozenset({
    "bit.ly",
    "tinyurl.com",
    "goo.gl",
    "t.co",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "adf.ly",
    "bit.do",
    "rebrand.ly",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "tiny.cc",
})

SPECIAL_CHAR_RE = re.compile(r"[@?=&%_+~#;!$*,]")
IPV4_RE = re.compile(r"^\d{1,3}(\.\d{1,3}){3}$")
ENCODED_RE = re.compile(r"%[0-9a-fA-F]{2}")


def normalize_url_string(raw_url: str) -> str:
    """Trim whitespace and ensure a scheme is present for parsing."""
    if not isinstance(raw_url, str):
        return ""
    trimmed = raw_url.strip()
    if not trimmed:
        return ""
    if "://" not in trimmed:
        return f"http://{trimmed}"
    return trimmed


def extract_features(raw_url: str) -> list[float]:
    """Extract the 20 URL-only numeric features in fixed order."""
    url = normalize_url_string(raw_url)
    if not url:
        return [0.0] * len(FEATURE_NAMES)

    try:
        parsed = urlparse(url)
    except ValueError:
        return [0.0] * len(FEATURE_NAMES)

    scheme = (parsed.scheme or "").lower()
    hostname = (parsed.hostname or "").lower().strip(".")
    netloc = parsed.netloc or ""
    path = parsed.path or ""
    query = parsed.query or ""

    try:
        port = parsed.port
    except ValueError:
        port = None

    url_lower = url.lower()

    url_length = len(url)
    hostname_length = len(hostname)
    num_dots = url.count(".")

    is_ipv4 = bool(IPV4_RE.match(hostname))
    is_ipv6 = ":" in hostname or ("[" in netloc and "]" in netloc)
    has_ip_address = 1 if (is_ipv4 or is_ipv6) else 0

    if has_ip_address or not hostname:
        num_subdomains = 0
    else:
        parts = [p for p in hostname.split(".") if p]
        num_subdomains = max(0, len(parts) - 2)

    num_hyphens_hostname = hostname.count("-")
    num_digits_hostname = sum(1 for ch in hostname if "0" <= ch <= "9")
    num_special_chars = len(SPECIAL_CHAR_RE.findall(url))
    has_at_symbol = 1 if "@" in url else 0
    is_https = 1 if scheme == "https" else 0

    num_suspicious_keywords = sum(1 for kw in SUSPICIOUS_KEYWORDS if kw in url_lower)
    has_suspicious_keywords = 1 if num_suspicious_keywords > 0 else 0

    is_shortener = 1 if hostname in URL_SHORTENERS else 0
    has_encoded_chars = 1 if ENCODED_RE.search(url) else 0

    path_segments = [seg for seg in path.split("/") if seg]
    excessive_path_depth = 1 if len(path_segments) >= 4 else 0

    has_unusual_port = 1 if (port is not None and port not in (80, 443)) else 0

    after_scheme = url.split("://", 1)[1] if "://" in url else url
    has_repeated_separators = 1 if ("//" in after_scheme or "--" in url or ".." in url) else 0

    has_suspicious_hostname = (
        1
        if (
            "xn--" in hostname
            or num_hyphens_hostname >= 3
            or num_digits_hostname >= 5
        )
        else 0
    )

    has_query_params = 1 if len(query) > 0 else 0
    query_length = len(query)

    return [
        float(url_length),
        float(hostname_length),
        float(num_dots),
        float(num_subdomains),
        float(num_hyphens_hostname),
        float(num_digits_hostname),
        float(num_special_chars),
        float(has_at_symbol),
        float(has_ip_address),
        float(is_https),
        float(has_suspicious_keywords),
        float(num_suspicious_keywords),
        float(is_shortener),
        float(has_encoded_chars),
        float(excessive_path_depth),
        float(has_unusual_port),
        float(has_repeated_separators),
        float(has_suspicious_hostname),
        float(has_query_params),
        float(query_length),
    ]
