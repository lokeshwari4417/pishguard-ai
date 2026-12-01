# PhishGuard AI — AI-Powered Phishing Website Detection System

**Tagline:** *Detect Threats. Browse Safely.*

PhishGuard AI is a privacy-preserving, client-side cybersecurity web application that detects phishing URLs directly inside the browser using a Scikit-learn Random Forest classifier exported to JavaScript. It requires **no database**, **no external backend hosting**, **no paid APIs**, and **never visits or fetches submitted URLs**.

---

## Abstract

Phishing websites remain one of the most common vectors for credential theft and financial fraud. Traditional blocklists cannot detect newly created zero-day phishing URLs, while server-based ML APIs introduce hosting costs, network latency, and privacy risks. PhishGuard AI solves this by training and benchmarking machine learning models in Python on 20 deterministic, URL-only lexical and structural features, exporting the trained Random Forest ensemble to JSON, and running inference, explainability, bulk CSV scanning, LocalStorage history, and PDF reporting entirely in the user's browser.

---

## Problem Statement & Proposed Solution

- **Problem:** Users need instant, trustworthy phishing risk analysis without sending potentially sensitive URLs to third-party servers or relying on static blocklists.
- **Proposed Solution:** A static-hosted React + Tailwind CSS application deployed on Vercel that performs 100% browser-local ML inference using an exported Random Forest model, paired with heuristic URL indicators, perturbation-based Explainable AI, LocalStorage scan history, and client-side PDF/CSV export.

---

## Key Features

- **Browser-Local Random Forest Inference:** Evaluates 50 exported decision trees directly in JavaScript.
- **20 Deterministic URL-Only Features:** Identical feature extraction in Python (`training/feature_extraction.py`) and JavaScript (`src/ml/featureExtractor.js`).
- **Explainable AI (Perturbation Drivers):** Shows which URL features pushed the model score higher or lower for each individual scan, alongside global feature importance.
- **Detailed Security Report:** Visual risk gauge (0–100), Low / Medium / High / Uncertain classification, URL character & Punycode (`xn--`) highlighting, heuristic indicator table, bilingual (English & Tamil) recommendations, Print, Copy, and client-side PDF download (`jsPDF`).
- **Security Dashboard & Scan History:** Real-time Recharts visualizations and searchable/filterable scan history persisted in browser `LocalStorage`.
- **Bulk CSV URL Scanner:** Local CSV upload, chunked progress bar, row-level validation, filtering, and CSV export.
- **Security Awareness & Model Performance Pages:** Educational phishing guide and transparent Scikit-learn benchmark results.

---

## Architecture

```text
React Frontend
  ↓
URL Input & Strict Validation (rejects javascript:, data:, file:, malformed hosts)
  ↓
JavaScript 20-Feature Extraction
  ↓
Exported Random Forest Model (50 Trees in src/ml/phishingModel.json)
  ↓
Browser-Based ML Prediction + Perturbation XAI
  ↓
Risk Assessment Engine (Low: 0–29, Medium: 30–69, High: 70–100, Uncertain band)
  ↓
Detailed Security Report + LocalStorage History + Client-Side PDF / CSV Export
```

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS, Lucide React
- **Visualizations:** Recharts
- **Client-Side Exports:** `jspdf`, `jspdf-autotable`, `papaparse`
- **ML Training (Local Only):** Python 3.11, Scikit-learn, Pandas, NumPy, Matplotlib
- **Testing:** Vitest, Testing Library, JSDOM
- **Deployment:** Vercel (Static SPA with `vercel.json` rewrites)

---

## Machine Learning Methodology & Dataset

- **Dataset:** [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) (UCI Machine Learning Repository, ID 967)
- **License:** Creative Commons Attribution 4.0 International (**CC BY 4.0**)
- **Label Mapping:** Original PhiUSIIL `label=1` (Legitimate) and `label=0` (Phishing) are mapped to `target = 1 - label` (`1 = Phishing`, `0 = Legitimate`).
- **Leakage Prevention:** Exact duplicate URLs are removed (`235,370` unique URLs), and `StratifiedGroupKFold(n_splits=5)` grouped by root domain ensures zero domain overlap between the training (`188,296`) and test (`47,074`) splits.

### Actual Held-Out Test Set Evaluation Metrics

| Algorithm | Accuracy | Precision | Recall | F1-Score |
|---|---:|---:|---:|---:|
| Logistic Regression | 96.69% | 99.02% | 93.19% | 96.01% |
| Decision Tree (max_depth=14) | 98.43% | 99.56% | 96.75% | 98.13% |
| **Random Forest (50 trees, deployed)** | **96.98%** | **98.22%** | **94.64%** | **96.40%** |

*Note: Decision Tree achieved the highest single-model F1-score on this domain-grouped split; Random Forest is deployed in the browser for ensemble vote consensus and smooth probability calibration.*

---

## Local Installation & Running

### 1. Frontend Application

```bash
npm install
npm run dev
```

### 2. Automated Tests & Production Build

```bash
npm test
npm run build
```

### 3. Re-running ML Training (Optional)

Download `PhiUSIIL_Phishing_URL_Dataset.csv` from UCI (ID 967) into `training/data/`, then run:

```bash
pip install -r requirements-training.txt
python training/train_model.py
```

---

## Vercel Deployment

1. Push the repository to GitHub (the `training/data/` folder is excluded via `.gitignore`).
2. Import the repository in **Vercel**.
3. Use the following build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. `vercel.json` is included for SPA nested-route fallback (`/*` → `/index.html`).

---

## Limitations & Future Enhancements

- **Limitations:** URL-only inspection cannot analyze webpage DOM content, visual brand spoofing, or WHOIS domain age; shortened URLs cannot be expanded without external network requests; LocalStorage history is browser-local and not synced across devices.
- **Future Enhancements:** Browser extension integration, WebAssembly/ONNX character-level URL models, and local Canvas-based QR-code URL decoding.
