# DropoutGuard AI

> **"Identify risk early. Support students sooner."**  
> AI-Driven Early Student Dropout Risk Prediction & Retention Platform

DropoutGuard AI is a hackathon-ready, full-stack web application designed for universities and academic institutions to proactively identify students at risk of dropping out early, explain key contributing friction indicators, and deliver structured, actionable early intervention plans.

---

## 1. Key Features

- **Real Machine Learning Pipeline**: Powered by a trained `scikit-learn` Random Forest Classifier with real evaluated metrics (92.9% Accuracy, 97.7% Recall, 83.5% F1 Score).
- **Interactive Risk Prediction Engine**: Enter academic metrics (Attendance, GPA, Internal Marks, Assignment Completion, Backlogs, Study Hours, Participation) and receive instant risk probabilities, risk tiers (Low, Medium, High), and feature-grounded risk indicators.
- **1-Click Judge Demo Scenarios**: Instant presets for High Risk, Medium Risk, and Low Risk student archetypes for seamless hackathon evaluations.
- **Explainable Key Risk Indicators**: Provides transparent feature contribution breakdowns (e.g. low attendance, failed subject backlogs) instead of opaque black-box outputs.
- **Actionable Intervention Plans**: Automated multi-tiered intervention recommendations (Faculty counselling, peer mentoring, study roadmaps, attendance alerts) with an integrated session log.
- **Student Retention Directory**: Search, multi-filter by department and risk tier, sort by academic metrics, paginate, and enroll new students with automated ML risk scoring.
- **Deep Institutional Analytics**: Chart.js visualizations for Risk Distribution, Attendance vs. Risk, GPA vs. Risk, Departmental Risk Breakdown, and Semester Risk Trajectories.
- **Ethical AI Compliance**: Prominent ethical disclaimers, non-judgmental terminology ("Predicted Risk", "Key risk indicators"), and clear synthetic dataset labeling.

---

## 2. Technology Stack

- **Frontend**: HTML5, Vanilla CSS3 (Stripe/Linear minimalist SaaS design system, responsive layout), Vanilla JavaScript (ES6+), Chart.js 4.x, Lucide Icons.
- **Backend**: Python Flask 3.x with RESTful API endpoints and Jinja2 templating.
- **Machine Learning**: `scikit-learn` (`RandomForestClassifier`), `numpy`, `pandas`, `joblib`.
- **Database**: SQLite3 (schema for `students`, `interventions`, and `risk_history`).

---

## 3. Architecture & Directory Structure

```
c:/student_drop/
├── app.py                     # Flask web server, page routes & RESTful APIs
├── train_model.py             # ML synthetic dataset generator & model training pipeline
├── init_db.py                 # SQLite database schema creation & realistic seeding
├── requirements.txt           # Python dependencies
├── README.md                  # Project documentation & setup instructions
├── dataset/
│   └── students.csv           # 1,200 synthetic student training records
├── models/
│   ├── dropout_model.pkl      # Trained Random Forest model binary
│   ├── feature_info.pkl       # Feature metadata, baseline benchmarks & encodings
│   └── metrics.json           # Out-of-sample test evaluation metrics
├── database/
│   └── dropoutguard.db        # SQLite database
├── static/
│   ├── css/
│   │   ├── style.css          # Core SaaS design system (tokens, cards, tables, gauge)
│   │   └── toast.css          # Toast notification alerts
│   ├── js/
│   │   ├── app.js             # Global navigation, modal helpers, toast engine
│   │   ├── dashboard.js       # Dashboard KPIs, Donut/Line charts, High-risk lists
│   │   ├── students.js        # Directory searching, filtering, sorting, pagination
│   │   ├── student_profile.js # Student trajectory chart & intervention logger
│   │   ├── predict.js         # Interactive prediction engine, circular gauge, presets
│   │   └── analytics.js       # Institutional analytics & model validation charts
│   └── img/
│       └── logo.svg           # Minimal shield + graduation icon
└── templates/
    ├── base.html              # Modern SaaS shell with sidebar and topbar
    ├── login.html             # Demo login page with 1-click credentials fill
    ├── dashboard.html         # Retention overview dashboard
    ├── students.html          # Student directory & management
    ├── student_profile.html   # Detailed student profile & intervention tracker
    ├── predict.html           # Risk prediction engine with instant scenario presets
    └── analytics.html         # Analytics dashboard & ML model validation
```

---

## 4. Installation & Setup

### Prerequisites
- Python 3.10+ (tested on Python 3.13)
- `pip` package manager

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Train the Machine Learning Model
```bash
python train_model.py
```
*Output: Generates `dataset/students.csv`, trains the Random Forest Classifier, computes validation metrics, and saves `models/dropout_model.pkl` and `models/metrics.json`.*

### 3. Initialize & Seed Database
```bash
python init_db.py
```
*Output: Creates `database/dropoutguard.db` and populates 20 realistic student records across engineering departments with computed risk scores.*

### 4. Run the Application
```bash
python app.py
```
Open your browser and navigate to: **`http://127.0.0.1:5000`**

---

## 5. Demo Login Credentials

For hackathon judges and evaluators:

| Field | Value |
|---|---|
| **Email** | `admin@dropoutguard.ai` |
| **Password** | `admin123` |

> *Tip: Click the **"Auto-fill Demo Credentials"** button on the login screen for 1-click access.*

---

## 6. Demo Judge Scenarios (Risk Prediction Engine)

When testing the `/predict` page, use the **1-Click Judge Demo Scenarios**:

1. **Scenario 1 (High Risk - Critical)**:
   - *Profile*: Arun Kumar (CSE, 2nd Year)
   - *Metrics*: Attendance: 48%, GPA: 4.5, Internal: 38%, Assignments: 35%, Backlogs: 3, Study Hours: 4.5, Participation: Low.
   - *Outcome*: High Risk (~85-92%), critical alerts for low attendance, backlogs, low GPA. Immediate counselling recommendations.
2. **Scenario 2 (Medium Risk - Moderate)**:
   - *Profile*: Rahul Kumar (ECE, 1st Year)
   - *Metrics*: Attendance: 68%, GPA: 6.2, Internal: 60%, Assignments: 62%, Backlogs: 1, Study Hours: 9.0, Participation: Medium.
   - *Outcome*: Medium Risk (~50-60%), watchlist warning, bi-weekly check-in recommendations.
3. **Scenario 3 (Low Risk - Healthy)**:
   - *Profile*: Ananya Patel (AI&DS, 2nd Year)
   - *Metrics*: Attendance: 94%, GPA: 8.9, Internal: 91%, Assignments: 96%, Backlogs: 0, Study Hours: 24.0, Participation: High.
   - *Outcome*: Low Risk (~8-15%), optimal standing, honors/project nominations.

---

## 7. Model Performance & Evaluation

The model was evaluated using an 80/20 stratified train/test split on 1,200 synthetic student records:

- **Algorithm**: `RandomForestClassifier(n_estimators=100, max_depth=7, class_weight='balanced')`
- **Test Accuracy**: **92.92%**
- **Test Recall (Sensitivity)**: **97.73%** *(Optimized to ensure at-risk students are not missed)*
- **Test Precision**: **72.88%**
- **Test F1 Score**: **83.50%**
- **Feature Importances**:
  1. Attendance (26.8%)
  2. Cumulative GPA (22.4%)
  3. Failed Subjects / Backlogs (19.1%)
  4. Internal Exam Marks (13.6%)
  5. Assignment Completion (10.2%)
  6. Study Hours / Week (5.5%)
  7. Classroom Participation (2.4%)

---

## 8. Ethical AI & Disclaimers

1. **Early-Warning Support**: Predictions are strictly intended as early-warning decision-support signals for faculty advisors and must not be used as the sole basis for disciplinary or academic sanctions.
2. **Synthetic Dataset Notice**: Demo predictions and evaluations are derived from synthetic training data designed to model realistic academic friction patterns for hackathon evaluation.
3. **Transparent Terminology**: Language throughout the platform avoids definitive labels like "Will Drop Out", using probabilistic indicators like "High Predicted Risk" and "Key Risk Indicators".

---

## 9. Limitations & Future Improvements

- **LMS Integration**: Future iterations can integrate directly with Canvas, Moodle, or Blackboard via LTI 1.3 for live gradebook and attendance syncing.
- **Longitudinal Time-Series Models**: Incorporating LSTM/Transformer models to track semester-by-semester velocity and sudden inflection drops.
- **Automated Communication**: Automated multi-channel notification pipelines (SMS / WhatsApp / Student Portal) to alert advisors when attendance falls below 75%.
- **Socio-Economic Privacy Guardrails**: Incorporating differential privacy to protect student identity while identifying demographic retention bottlenecks.
