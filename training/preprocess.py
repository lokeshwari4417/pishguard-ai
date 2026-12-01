"""
Dataset ingestion, cleaning, deduplication, and domain-grouped splitting
for PhishGuard AI.

Dataset: PhiUSIIL Phishing URL Dataset (UCI ML Repository ID 967, CC BY 4.0)
Note on label polarity: In PhiUSIIL, label=1 is legitimate and label=0 is phishing.
We map target = 1 - label so that 1 = Phishing and 0 = Legitimate.
"""

from pathlib import Path
from urllib.parse import urlparse
import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedGroupKFold

from feature_extraction import FEATURE_NAMES, extract_features, normalize_url_string


DATASET_METADATA = {
    "name": "PhiUSIIL Phishing URL Dataset",
    "source": "UCI Machine Learning Repository (ID 967)",
    "url": "https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset",
    "license": "CC BY 4.0",
    "original_label_convention": "1 = Legitimate, 0 = Phishing",
    "mapped_target_convention": "1 = Phishing, 0 = Legitimate",
}


def extract_domain_group(raw_url: str) -> str:
    """Extract hostname group key to prevent domain leakage across train/test splits."""
    norm = normalize_url_string(raw_url)
    try:
        host = (urlparse(norm).hostname or "").lower().strip(".")
    except ValueError:
        return "invalid"
    if not host:
        return "empty"
    parts = host.split(".")
    if len(parts) >= 2:
        return ".".join(parts[-2:])
    return host


def load_and_prepare_dataset(csv_path: Path):
    """Load raw URLs and labels, deduplicate, extract features, and split by domain group."""
    if not csv_path.exists():
        raise FileNotFoundError(
            f"Dataset not found at {csv_path}. "
            "Download PhiUSIIL_Phishing_URL_Dataset.csv from UCI (ID 967) into training/data/."
        )

    df = pd.read_csv(csv_path, usecols=["URL", "label"])
    raw_count = len(df)

    df = df.dropna(subset=["URL", "label"]).copy()
    df["URL"] = df["URL"].astype(str).str.strip()
    df = df[df["URL"] != ""]
    df["target"] = 1 - df["label"].astype(int)

    # Remove exact duplicate URLs
    df = df.drop_duplicates(subset=["URL"]).reset_index(drop=True)
    dedup_count = len(df)

    # Extract 20 URL-only features
    features_list = [extract_features(u) for u in df["URL"]]
    X = np.array(features_list, dtype=np.float64)
    y = df["target"].to_numpy(dtype=np.int64)
    groups = np.array([extract_domain_group(u) for u in df["URL"]])

    # StratifiedGroupKFold (5 folds -> 80% train, 20% test) prevents domain leakage
    sgkf = StratifiedGroupKFold(n_splits=5)
    train_idx, test_idx = next(sgkf.split(X, y, groups))

    return {
        "X_train": X[train_idx],
        "X_test": X[test_idx],
        "y_train": y[train_idx],
        "y_test": y[test_idx],
        "urls_train": df["URL"].iloc[train_idx].tolist(),
        "urls_test": df["URL"].iloc[test_idx].tolist(),
        "feature_names": FEATURE_NAMES,
        "stats": {
            "raw_rows": int(raw_count),
            "deduplicated_rows": int(dedup_count),
            "train_samples": int(len(train_idx)),
            "test_samples": int(len(test_idx)),
            "train_phishing": int(y[train_idx].sum()),
            "train_legitimate": int((1 - y[train_idx]).sum()),
            "test_phishing": int(y[test_idx].sum()),
            "test_legitimate": int((1 - y[test_idx]).sum()),
            "unique_domains_train": int(len(set(groups[train_idx]))),
            "unique_domains_test": int(len(set(groups[test_idx]))),
        },
    }
