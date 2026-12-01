"""
Export trained Scikit-learn RandomForestClassifier to compact JSON
for deterministic browser-based JavaScript inference.
"""

import json
from pathlib import Path
import numpy as np


def export_tree(estimator) -> dict:
    """Extract a single DecisionTreeClassifier into flat arrays."""
    tree = estimator.tree_
    # Probability of class 1 (Phishing) at each node
    values = tree.value[:, 0, :]
    row_sums = values.sum(axis=1, keepdims=True)
    row_sums[row_sums == 0] = 1.0
    phishing_probs = (values[:, 1] / row_sums[:, 0]).tolist()

    return {
        "childrenLeft": tree.children_left.tolist(),
        "childrenRight": tree.children_right.tolist(),
        "feature": tree.feature.tolist(),
        "threshold": [round(float(t), 6) for t in tree.threshold.tolist()],
        "prob": [round(float(p), 6) for p in phishing_probs],
    }


def export_random_forest(
    rf_model,
    feature_names: list[str],
    model_out_path: Path,
    metadata_out_path: Path,
    dataset_info: dict,
    metrics_summary: dict,
):
    """Export all trees and metadata for browser inference."""
    trees = [export_tree(est) for est in rf_model.estimators_]

    model_payload = {
        "modelType": "RandomForestClassifier",
        "nEstimators": len(trees),
        "featureNames": feature_names,
        "trees": trees,
    }

    model_out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(model_out_path, "w", encoding="utf-8") as f:
        json.dump(model_payload, f, separators=(",", ":"))

    metadata_payload = {
        "modelName": "PhishGuard Random Forest",
        "algorithm": "RandomForestClassifier",
        "version": "1.0.0",
        "nEstimators": len(trees),
        "maxDepth": int(rf_model.max_depth) if rf_model.max_depth else None,
        "featureCount": len(feature_names),
        "featureNames": feature_names,
        "dataset": dataset_info,
        "metrics": metrics_summary,
        "thresholds": {
            "lowMax": 29,
            "mediumMax": 69,
            "highMin": 70,
            "uncertainBand": [0.42, 0.58],
        },
    }

    metadata_out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(metadata_out_path, "w", encoding="utf-8") as f:
        json.dump(metadata_payload, f, indent=2)


def export_parity_samples(
    rf_model,
    urls_test: list[str],
    X_test: np.ndarray,
    y_test: np.ndarray,
    out_path: Path,
    sample_count: int = 30,
):
    """Save deterministic test samples for Python vs JavaScript parity verification."""
    rng = np.random.default_rng(42)
    phish_idx = np.where(y_test == 1)[0]
    legit_idx = np.where(y_test == 0)[0]

    half = sample_count // 2
    chosen = np.concatenate([
        rng.choice(phish_idx, size=min(half, len(phish_idx)), replace=False),
        rng.choice(legit_idx, size=min(half, len(legit_idx)), replace=False),
    ])

    probs = rf_model.predict_proba(X_test[chosen])[:, 1]
    samples = []
    for idx, prob in zip(chosen, probs):
        samples.append({
            "url": urls_test[int(idx)],
            "label": int(y_test[int(idx)]),
            "features": [float(v) for v in X_test[int(idx)].tolist()],
            "pythonPhishingScore": round(float(prob), 6),
        })

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(samples, f, indent=2)
