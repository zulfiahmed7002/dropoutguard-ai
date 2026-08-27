"""
DropoutGuard AI - ML Pipeline Training & Evaluation
Generates synthetic student training dataset, trains Random Forest Classifier,
evaluates test performance metrics, and exports artifacts.
"""

import os
import json
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# Directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
MODELS_DIR = os.path.join(BASE_DIR, 'models')

os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

DATASET_PATH = os.path.join(DATASET_DIR, 'students.csv')
MODEL_PATH = os.path.join(MODELS_DIR, 'dropout_model.pkl')
FEATURE_INFO_PATH = os.path.join(MODELS_DIR, 'feature_info.pkl')
METRICS_PATH = os.path.join(MODELS_DIR, 'metrics.json')

FIRST_NAMES = [
    "Aarav", "Aditi", "Ananya", "Arun", "Bhavya", "Chetan", "Dev", "Divya",
    "Ishaan", "Kavya", "Manish", "Neha", "Nikhil", "Pooja", "Pranav", "Priya",
    "Rahul", "Rhea", "Rohan", "Sanjay", "Shreya", "Sneha", "Tanvi", "Varun",
    "Vikram", "Yash", "Zoya", "Karan", "Meera", "Siddharth", "Ayesha", "Rajat"
]

LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Kumar", "Singh", "Reddy", "Nair", "Gupta",
    "Mehta", "Chopra", "Deshmukh", "Iyer", "Joshi", "Kapoor", "Malhotra", "Rao",
    "Bose", "Menon", "Saxena", "Bhatia", "Mukherjee", "Pillai", "Das", "Sen"
]

DEPARTMENTS = ["CSE", "ECE", "ME", "IT", "CE", "AI&DS"]
YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"]
PARTICIPATION_LEVELS = ["Low", "Medium", "High"]
PARTICIPATION_MAP = {"Low": 0, "Medium": 1, "High": 2}


def generate_synthetic_dataset(num_samples=1200, seed=42):
    """
    Generate realistic synthetic student records for training the dropout risk model.
    """
    np.random.seed(seed)

    records = []
    for i in range(1, num_samples + 1):
        stu_id = f"STU{1000 + i}"
        name = f"{np.random.choice(FIRST_NAMES)} {np.random.choice(LAST_NAMES)}"
        dept = np.random.choice(DEPARTMENTS, p=[0.28, 0.20, 0.15, 0.17, 0.08, 0.12])
        year = np.random.choice(YEARS, p=[0.30, 0.28, 0.24, 0.18])

        # Academic archetype assignment (creates realistic feature correlations)
        archetype = np.random.choice(["thriving", "average", "struggling", "high_risk"], p=[0.42, 0.30, 0.18, 0.10])

        if archetype == "thriving":
            attendance = np.clip(np.random.normal(88, 6), 65, 100)
            gpa = np.clip(np.random.normal(8.4, 0.7), 6.5, 10.0)
            internal_marks = np.clip(np.random.normal(82, 8), 60, 100)
            assignment_completion = np.clip(np.random.normal(90, 7), 70, 100)
            failed_subjects = np.random.choice([0, 1], p=[0.95, 0.05])
            study_hours = np.clip(np.random.normal(20, 5), 8, 38)
            participation = np.random.choice(["Medium", "High"], p=[0.35, 0.65])
        elif archetype == "average":
            attendance = np.clip(np.random.normal(74, 8), 55, 92)
            gpa = np.clip(np.random.normal(6.8, 0.8), 5.0, 8.5)
            internal_marks = np.clip(np.random.normal(68, 10), 45, 88)
            assignment_completion = np.clip(np.random.normal(74, 10), 45, 92)
            failed_subjects = np.random.choice([0, 1, 2], p=[0.75, 0.20, 0.05])
            study_hours = np.clip(np.random.normal(14, 4), 6, 26)
            participation = np.random.choice(["Low", "Medium", "High"], p=[0.20, 0.60, 0.20])
        elif archetype == "struggling":
            attendance = np.clip(np.random.normal(60, 9), 40, 80)
            gpa = np.clip(np.random.normal(5.4, 0.7), 3.8, 7.0)
            internal_marks = np.clip(np.random.normal(52, 10), 30, 72)
            assignment_completion = np.clip(np.random.normal(54, 12), 25, 78)
            failed_subjects = np.random.choice([0, 1, 2, 3], p=[0.30, 0.40, 0.20, 0.10])
            study_hours = np.clip(np.random.normal(9, 3), 3, 18)
            participation = np.random.choice(["Low", "Medium"], p=[0.60, 0.40])
        else:  # high_risk
            attendance = np.clip(np.random.normal(48, 10), 25, 68)
            gpa = np.clip(np.random.normal(4.2, 0.8), 2.2, 5.8)
            internal_marks = np.clip(np.random.normal(38, 11), 18, 60)
            assignment_completion = np.clip(np.random.normal(36, 12), 10, 60)
            failed_subjects = np.random.choice([1, 2, 3, 4, 5], p=[0.15, 0.35, 0.30, 0.15, 0.05])
            study_hours = np.clip(np.random.normal(5, 2.5), 1, 12)
            participation = np.random.choice(["Low", "Medium"], p=[0.85, 0.15])

        # Latent risk probability formula
        part_num = PARTICIPATION_MAP[participation]
        part_effect = 0.8 if part_num == 0 else (-0.4 if part_num == 2 else 0.0)

        z = (
            -3.2
            + 0.045 * (72 - attendance)
            + 0.55 * (6.5 - gpa)
            + 0.032 * (62 - internal_marks)
            + 0.028 * (68 - assignment_completion)
            + 0.72 * failed_subjects
            + 0.075 * (13 - study_hours)
            + part_effect
            + np.random.normal(0, 0.4)
        )
        prob = 1 / (1 + np.exp(-z))
        dropout = 1 if prob >= 0.5 else 0

        records.append({
            "student_id": stu_id,
            "name": name,
            "department": dept,
            "year": year,
            "attendance": round(float(attendance), 1),
            "gpa": round(float(gpa), 2),
            "internal_marks": round(float(internal_marks), 1),
            "assignment_completion": round(float(assignment_completion), 1),
            "failed_subjects": int(failed_subjects),
            "study_hours": round(float(study_hours), 1),
            "participation": participation,
            "dropout": int(dropout)
        })

    df = pd.DataFrame(records)
    df.to_csv(DATASET_PATH, index=False)
    print(f"[OK] Generated {len(df)} synthetic records -> {DATASET_PATH}")
    print(f"     Class balance: Retained (0) = {(df['dropout'] == 0).sum()}, At Risk (1) = {(df['dropout'] == 1).sum()}")
    return df


def train_and_evaluate():
    """
    Train Random Forest Classifier, compute real performance metrics, and save model artifacts.
    """
    print("[*] Loading and preparing dataset...")
    df = pd.read_csv(DATASET_PATH)

    # Feature definitions
    feature_cols = [
        "attendance",
        "gpa",
        "internal_marks",
        "assignment_completion",
        "failed_subjects",
        "study_hours",
        "participation_encoded"
    ]

    df_model = df.copy()
    df_model["participation_encoded"] = df_model["participation"].map(PARTICIPATION_MAP)

    X = df_model[feature_cols]
    y = df_model["dropout"]

    # Calculate baseline distributions (for explanation contribution logic)
    feature_stats = {}
    for col in ["attendance", "gpa", "internal_marks", "assignment_completion", "failed_subjects", "study_hours"]:
        feature_stats[col] = {
            "mean": float(X[col].mean()),
            "std": float(X[col].std()),
            "median": float(X[col].median()),
            "healthy_benchmark": float(df_model[df_model["dropout"] == 0][col].mean())
        }

    # 80/20 Stratified Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"[*] Training Random Forest Classifier on {len(X_train)} samples...")
    clf = RandomForestClassifier(
        n_estimators=100,
        max_depth=7,
        min_samples_split=6,
        min_samples_leaf=3,
        random_state=42,
        class_weight="balanced"
    )
    clf.fit(X_train, y_train)

    # Evaluation on Test Set
    y_pred = clf.predict(X_test)
    y_pred_proba = clf.predict_proba(X_test)[:, 1]

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred))
    rec = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred))
    cm = confusion_matrix(y_test, y_pred).tolist()

    # Feature Importances
    importances = clf.feature_importances_
    feat_names = [
        "Attendance",
        "GPA",
        "Internal Exam Marks",
        "Assignment Completion",
        "Failed Subjects",
        "Study Hours",
        "Participation Level"
    ]
    feat_imp = [
        {"feature": name, "importance": round(float(imp) * 100, 2)}
        for name, imp in sorted(zip(feat_names, importances), key=lambda x: x[1], reverse=True)
    ]

    print("\n--- Model Evaluation Results ---")
    print(f"Algorithm:           Random Forest Classifier")
    print(f"Test Accuracy:       {acc * 100:.2f}%")
    print(f"Test Precision:      {prec * 100:.2f}%")
    print(f"Test Recall:         {rec * 100:.2f}%")
    print(f"Test F1 Score:       {f1 * 100:.2f}%")
    print(f"Confusion Matrix:    TN={cm[0][0]}, FP={cm[0][1]}, FN={cm[1][0]}, TP={cm[1][1]}")

    # Save artifacts
    joblib.dump(clf, MODEL_PATH)
    print(f"[OK] Saved model -> {MODEL_PATH}")

    feature_info = {
        "feature_cols": feature_cols,
        "feature_names": feat_names,
        "participation_map": PARTICIPATION_MAP,
        "feature_stats": feature_stats,
        "feature_importances": feat_imp
    }
    joblib.dump(feature_info, FEATURE_INFO_PATH)
    print(f"[OK] Saved feature metadata -> {FEATURE_INFO_PATH}")

    metrics_data = {
        "algorithm": "Random Forest Classifier",
        "n_estimators": 100,
        "max_depth": 7,
        "total_samples": len(df),
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "accuracy": round(acc * 100, 2),
        "precision": round(prec * 100, 2),
        "recall": round(rec * 100, 2),
        "f1_score": round(f1 * 100, 2),
        "confusion_matrix": {
            "true_negative": cm[0][0],
            "false_positive": cm[0][1],
            "false_negative": cm[1][0],
            "true_positive": cm[1][1]
        },
        "feature_importances": feat_imp,
        "note": "Demo predictions are based on synthetic training data and are intended for demonstration purposes."
    }

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_data, f, indent=2)
    print(f"[OK] Saved evaluation metrics -> {METRICS_PATH}")


if __name__ == "__main__":
    generate_synthetic_dataset(1200)
    train_and_evaluate()
