# PhishGuard AI — ML Training Pipeline

This directory contains the Python + Scikit-learn machine learning pipeline used to train, evaluate, and export the PhishGuard AI phishing URL detection model for browser-based JavaScript inference.

## Dataset

- **Name:** PhiUSIIL Phishing URL Dataset
- **Source:** UCI Machine Learning Repository (ID 967)
- **License:** CC BY 4.0
- **Label Mapping:** Original `label=1` (Legitimate) and `label=0` (Phishing) are mapped to `target = 1 - label` (`1 = Phishing`, `0 = Legitimate`).
- **Leakage Prevention:** Exact duplicate URLs are removed, and `StratifiedGroupKFold(n_splits=5)` grouped by root domain ensures zero domain overlap between training and test splits.

## Setup & Execution

```bash
pip install -r training/requirements-training.txt
python training/train_model.py
```

## Outputs

- `training-results/metrics.json` & `src/data/modelMetrics.json` — Full evaluation metrics for Logistic Regression, Decision Tree, and Random Forest.
- `training-results/confusion-matrix.png` — Confusion matrix plot for the Random Forest model.
- `src/ml/phishingModel.json` — Exported decision tree structures for browser inference.
- `src/ml/modelMetadata.json` — Model metadata and configurable thresholds.
- `tests/parity-samples.json` — Golden test samples for Python/JS prediction parity tests.
