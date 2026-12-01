"""
Evaluation utilities for PhishGuard AI models.
Computes metrics, confusion matrices, FPR/FNR, and generates visualizations.
"""

import json
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)


def evaluate_classifier(name: str, model, X_test: np.ndarray, y_test: np.ndarray) -> dict:
    """Compute comprehensive evaluation metrics on the test set."""
    y_pred = model.predict(X_test)
    cm = confusion_matrix(y_test, y_pred, labels=[0, 1])
    tn, fp, fn, tp = [int(v) for v in cm.ravel()]

    fpr = fp / (fp + tn) if (fp + tn) > 0 else 0.0
    fnr = fn / (fn + tp) if (fn + tp) > 0 else 0.0

    return {
        "name": name,
        "accuracy": round(float(accuracy_score(y_test, y_pred)), 6),
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 6),
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 6),
        "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 6),
        "false_positive_rate": round(float(fpr), 6),
        "false_negative_rate": round(float(fnr), 6),
        "confusion_matrix": {
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "tp": tp,
            "matrix": [[tn, fp], [fn, tp]],
        },
        "classification_report": classification_report(
            y_test,
            y_pred,
            target_names=["Legitimate", "Phishing"],
            output_dict=True,
            zero_division=0,
        ),
    }


def save_confusion_matrix_plot(cm_dict: dict, model_name: str, out_path: Path):
    """Render and save a clean confusion matrix PNG."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    matrix = np.array(cm_dict["matrix"])

    fig, ax = plt.subplots(figsize=(6, 5), dpi=150)
    im = ax.imshow(matrix, interpolation="nearest", cmap="Blues")
    ax.figure.colorbar(im, ax=ax)

    classes = ["Legitimate (0)", "Phishing (1)"]
    ax.set(
        xticks=[0, 1],
        yticks=[0, 1],
        xticklabels=classes,
        yticklabels=classes,
        ylabel="Actual Label",
        xlabel="Predicted Label",
        title=f"Confusion Matrix — {model_name}",
    )

    thresh = matrix.max() / 2.0
    for i in range(2):
        for j in range(2):
            ax.text(
                j,
                i,
                f"{matrix[i, j]:,}",
                ha="center",
                va="center",
                color="white" if matrix[i, j] > thresh else "#172033",
                fontsize=12,
                fontweight="bold",
            )

    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)


def save_metrics_json(payload: dict, paths: list[Path]):
    """Write evaluation metrics JSON to one or more output paths."""
    for p in paths:
        p.parent.mkdir(parents=True, exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2)
