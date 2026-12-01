"""
Main ML training pipeline for PhishGuard AI.
Trains and compares Logistic Regression, Decision Tree, and Random Forest
on URL-only features extracted from the PhiUSIIL dataset.
"""

from datetime import datetime, timezone
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

from evaluate_model import (
    evaluate_classifier,
    save_confusion_matrix_plot,
    save_metrics_json,
)
from export_model import export_parity_samples, export_random_forest
from preprocess import DATASET_METADATA, load_and_prepare_dataset

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_CSV = ROOT_DIR / "training" / "data" / "PhiUSIIL_Phishing_URL_Dataset.csv"


def main():
    print("[1/5] Loading and preprocessing dataset...")
    data = load_and_prepare_dataset(DATA_CSV)
    X_train, X_test = data["X_train"], data["X_test"]
    y_train, y_test = data["y_train"], data["y_test"]
    feature_names = data["feature_names"]
    stats = data["stats"]

    print(
        f"Dataset ready: {stats['deduplicated_rows']:,} unique URLs | "
        f"Train: {stats['train_samples']:,} | Test: {stats['test_samples']:,}"
    )

    print("[2/5] Training Logistic Regression, Decision Tree, and Random Forest...")
    models = {
        "Logistic Regression": Pipeline([
            ("scaler", StandardScaler()),
            (
                "clf",
                LogisticRegression(
                    max_iter=1000,
                    class_weight="balanced",
                    random_state=42,
                ),
            ),
        ]),
        "Decision Tree": DecisionTreeClassifier(
            max_depth=14,
            min_samples_leaf=5,
            class_weight="balanced",
            random_state=42,
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=50,
            max_depth=14,
            min_samples_leaf=5,
            class_weight="balanced",
            n_jobs=-1,
            random_state=42,
        ),
    }

    evaluations = []
    for name, model in models.items():
        print(f"  -> Fitting {name}...")
        model.fit(X_train, y_train)
        metrics = evaluate_classifier(name, model, X_test, y_test)
        evaluations.append(metrics)
        print(
            f"     Accuracy: {metrics['accuracy']:.4f} | "
            f"Precision: {metrics['precision']:.4f} | "
            f"Recall: {metrics['recall']:.4f} | "
            f"F1: {metrics['f1_score']:.4f}"
        )

    best_eval = max(evaluations, key=lambda m: m["f1_score"])
    rf_model = models["Random Forest"]
    rf_eval = next(m for m in evaluations if m["name"] == "Random Forest")

    importances = [
        {"feature": fname, "importance": round(float(imp), 6)}
        for fname, imp in sorted(
            zip(feature_names, rf_model.feature_importances_),
            key=lambda x: x[1],
            reverse=True,
        )
    ]

    print("[3/5] Saving evaluation metrics and confusion matrix...")
    metrics_payload = {
        "evaluated": True,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": {**DATASET_METADATA, **stats},
        "selectedModel": rf_eval["name"],
        "bestByF1": best_eval["name"],
        "selectedMetrics": rf_eval,
        "modelComparison": evaluations,
        "featureImportance": importances,
    }

    save_metrics_json(
        metrics_payload,
        [
            ROOT_DIR / "training-results" / "metrics.json",
            ROOT_DIR / "src" / "data" / "modelMetrics.json",
        ],
    )
    save_confusion_matrix_plot(
        rf_eval["confusion_matrix"],
        "Random Forest",
        ROOT_DIR / "training-results" / "confusion-matrix.png",
    )

    print("[4/5] Exporting Random Forest for browser-based JavaScript inference...")
    export_random_forest(
        rf_model=rf_model,
        feature_names=feature_names,
        model_out_path=ROOT_DIR / "src" / "ml" / "phishingModel.json",
        metadata_out_path=ROOT_DIR / "src" / "ml" / "modelMetadata.json",
        dataset_info={**DATASET_METADATA, **stats},
        metrics_summary={
            "accuracy": rf_eval["accuracy"],
            "precision": rf_eval["precision"],
            "recall": rf_eval["recall"],
            "f1_score": rf_eval["f1_score"],
        },
    )

    print("[5/5] Generating Python/JS parity verification samples...")
    export_parity_samples(
        rf_model=rf_model,
        urls_test=data["urls_test"],
        X_test=X_test,
        y_test=y_test,
        out_path=ROOT_DIR / "tests" / "parity-samples.json",
        sample_count=30,
    )

    print("Training pipeline completed successfully.")


if __name__ == "__main__":
    main()
