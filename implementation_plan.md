# Implementation Plan - DropoutGuard AI

DropoutGuard AI is a hackathon-ready, full-stack web platform that leverages machine learning (Random Forest Classifier) to identify students at risk of dropping out early, explain key contributing risk indicators, and provide structured intervention recommendations.

## Proposed Architecture

```
dropoutguard-ai/
├── app.py                     # Flask application & REST API endpoints
├── train_model.py             # ML dataset generator, Random Forest training & evaluation
├── init_db.py                 # SQLite database schema creation & realistic student seeding
├── requirements.txt           # Dependencies (Flask, scikit-learn, pandas, numpy, joblib)
├── README.md                  # Complete documentation, setup guide, demo credentials
├── dataset/
│   └── students.csv           # 1,200+ synthetic student records with academic & engagement features
├── models/
│   ├── dropout_model.pkl      # Trained scikit-learn RandomForestClassifier
│   ├── feature_info.pkl       # Feature metadata, baseline metrics, categorical encoders
│   └── metrics.json           # Test evaluation metrics (accuracy, precision, recall, f1, importances)
├── database/
│   └── dropoutguard.db        # SQLite database (students and interventions tables)
├── static/
│   ├── css/
│   │   ├── style.css          # Design system: tokens, typography, layout, cards, badges, charts, modal
│   │   └── toast.css          # Toast notification alerts
│   ├── js/
│   │   ├── app.js             # Common navigation, sidebar, toast system, demo helpers
│   │   ├── dashboard.js       # Dashboard KPIs, Chart.js donut/line charts, high-risk table
│   │   ├── students.js        # Student list, multi-filter, search, sort, pagination, new student modal
│   │   ├── student_profile.js # Detailed profile, metric cards, student trend chart, intervention logging
│   │   ├── predict.js         # Interactive prediction form, 1-click judge presets, circular risk gauge,
│   │   │                      # feature contribution breakdown bars, actionable recommendations
│   │   └── analytics.js       # Risk distribution, Attendance vs Risk, GPA vs Risk, Dept breakdown,
│   │                          # Monthly trend, real ML model metrics card & ethical disclaimer
│   └── img/
│       └── logo.svg           # Minimal shield + graduation cap icon
└── templates/
    ├── base.html              # Modern SaaS shell with sidebar navigation, header, user avatar
    ├── login.html             # Demo login page (admin@dropoutguard.ai / admin123) with 1-click fill
    ├── dashboard.html         # Overview dashboard with KPIs, charts, and students needing attention
    ├── students.html          # Student directory & management
    ├── student_profile.html   # Detailed student profile & intervention tracker
    ├── predict.html           # Risk prediction engine with instant scenario presets
    └── analytics.html         # Analytics dashboard & real ML model performance metrics
```

## User Review Required

> [!IMPORTANT]
> - Machine Learning Algorithm: `RandomForestClassifier` from `scikit-learn` trained on a synthetic dataset of 1,200 student records with 7 core features: `attendance`, `gpa`, `internal_marks`, `assignment_completion`, `failed_subjects`, `study_hours`, `participation`.
> - Risk Scoring Thresholds:
>   - **0% – 39%**: Low Risk (Green badge `#10b981`)
>   - **40% – 69%**: Medium Risk (Amber badge `#f59e0b`)
>   - **70% – 100%**: High Risk (Red badge `#ef4444`)
> - Demo Credentials: `admin@dropoutguard.ai` / `admin123` with a 1-click "Auto-fill Demo Login" button for judges.
> - Ethical AI compliance: Non-judgmental terminology ("Predicted Risk", "Key risk indicators", "Recommended support") and prominent disclaimers.

## Proposed Changes

### 1. Python Environment & Dependencies
#### [NEW] [requirements.txt](file:///c:/student_drop/requirements.txt)
- `flask>=3.0.0`
- `scikit-learn>=1.4.0`
- `pandas>=2.2.0`
- `numpy>=1.26.0`
- `joblib>=1.3.0`

---

### 2. Machine Learning Pipeline
#### [NEW] [train_model.py](file:///c:/student_drop/train_model.py)
- Synthesizes realistic 1,200 student data records saved to `dataset/students.csv`.
- Features:
  - `attendance` (30 - 100%)
  - `gpa` (2.0 - 10.0)
  - `internal_marks` (20 - 100%)
  - `assignment_completion` (15 - 100%)
  - `failed_subjects` (0 - 6)
  - `study_hours` (2 - 35 hrs/wk)
  - `participation` ('Low', 'Medium', 'High')
- Trains `RandomForestClassifier(n_estimators=100, max_depth=7, random_state=42)`.
- Calculates real test metrics (Accuracy, Precision, Recall, F1 Score, Confusion Matrix, Feature Importances).
- Saves:
  - `models/dropout_model.pkl`
  - `models/feature_info.pkl`
  - `models/metrics.json`

---

### 3. Database & Seeding
#### [NEW] [init_db.py](file:///c:/student_drop/init_db.py)
- Initializes SQLite schema `database/dropoutguard.db`.
- Tables:
  - `students` (id, student_id, name, email, department, year, attendance, gpa, internal_marks, assignment_completion, failed_subjects, study_hours, participation, risk_score, risk_level, key_factors, created_at, updated_at)
  - `interventions` (id, student_id, type, notes, status, faculty, created_at)
- Seeds ~25 realistic diverse student records with real predictions from the trained model.

---

### 4. Flask Application & REST APIs
#### [NEW] [app.py](file:///c:/student_drop/app.py)
- Routes:
  - `GET /`, `GET /login`, `POST /login`, `GET /logout`
  - `GET /dashboard`
  - `GET /students`, `GET /student/<id>`
  - `GET /predict`, `POST /predict`
  - `GET /analytics`
- REST APIs:
  - `GET /api/students` (supports search, department filter, risk filter, sort, pagination)
  - `POST /api/students` (creates new student and computes risk)
  - `GET /api/students/<id>`
  - `POST /api/predict` (runs ML model, returns risk probability %, risk tier, factor contribution breakdown, and tailored intervention recommendations)
  - `POST /api/interventions` (logs counselling/mentoring actions)
  - `GET /api/statistics` (aggregates KPIs, risk distribution, department breakdowns, and ML model metrics)
  - `GET /api/demo-scenarios` (returns High, Medium, and Low risk preset scenarios)

---

### 5. Frontend & UI/UX
#### [NEW] [templates/base.html](file:///c:/student_drop/templates/base.html)
- Clean layout with responsive sidebar, top navbar, breadcrumbs, user profile dropdown, and toast notifications.
- Inter font, Lucide icons, Chart.js 4.x integration.

#### [NEW] [templates/login.html](file:///c:/student_drop/templates/login.html)
- Clean SaaS login card with pre-filled demo button (`admin@dropoutguard.ai` / `admin123`).

#### [NEW] [templates/dashboard.html](file:///c:/student_drop/templates/dashboard.html)
- Header: "Good morning, Admin" / "Here's an overview of student retention risk."
- 4 KPI cards with trend indicators: Total Students, High Risk, Medium Risk, Low Risk.
- Risk Distribution (Donut Chart) & Risk Trend over time (Line Chart).
- High-Risk Students summary table.
- "Students Needing Attention" Top 5 critical cards with main risk factor and direct profile links.

#### [NEW] [templates/students.html](file:///c:/student_drop/templates/students.html)
- Search bar, department dropdown filter, risk level filter, sorting options.
- Data table with badge statuses and action buttons.
- "Add Student" modal with live auto-prediction.

#### [NEW] [templates/student_profile.html](file:///c:/student_drop/templates/student_profile.html)
- Student header (Name, Dept, Year, Risk Badge).
- Metric cards: Attendance, GPA, Internal Marks, Assignments, Failed Subjects, Study Hours, Participation.
- Student performance radar / trend chart.
- Identified Key Risk Indicators and Actionable Intervention Checklist.
- Mentorship & notes logging timeline.

#### [NEW] [templates/predict.html](file:///c:/student_drop/templates/predict.html)
- "Predict Student Dropout Risk" form with comprehensive validation.
- "1-Click Judge Demo Scenarios" buttons (Scenario 1: High Risk, Scenario 2: Medium Risk, Scenario 3: Low Risk).
- Dynamic Results:
  - Circular SVG Risk Gauge (0-100%).
  - Risk Level Badge (Low, Medium, High).
  - "Why is this student at risk?" Key risk indicator contribution progress bars.
  - Tailored Early Intervention checklist.
  - "Save to Database" and "Print / Export Report" actions.

#### [NEW] [templates/analytics.html](file:///c:/student_drop/templates/analytics.html)
- Deep analytics: Risk distribution, Attendance vs Risk, GPA vs Risk, Risk by Department, Monthly trends.
- "Model Information" section displaying actual scikit-learn metrics: Algorithm, Training Samples count, Accuracy, Precision, Recall, F1 Score, and Feature Importance ranking.
- Prominent synthetic data and ethical AI advisory disclaimers.

#### [NEW] [static/css/style.css](file:///c:/student_drop/static/css/style.css)
- Custom CSS design system: Stripe/Linear minimalist aesthetic, HSL-tailored tokens, crisp typography, responsive layout, smooth transitions, print stylesheet.

#### [NEW] [static/js/*](file:///c:/student_drop/static/js/)
- Modular Vanilla JavaScript files for clean reactivity without large framework bloat.

---

### 6. Documentation
#### [NEW] [README.md](file:///c:/student_drop/README.md)
- Complete hackathon README with overview, features, architecture, installation, train instructions, demo credentials, dataset explanation, limitations, and future improvements.

## Verification Plan

### Automated Verification
1. Install dependencies via pip: `pip install -r requirements.txt`.
2. Run model training: `python train_model.py` and verify `models/dropout_model.pkl` and `models/metrics.json` are created with valid evaluation metrics.
3. Initialize database: `python init_db.py` and verify `database/dropoutguard.db` is populated with seeded students.
4. Run integration test script to verify all REST endpoints: `/login`, `/dashboard`, `/students`, `/student/1`, `/predict`, `/analytics`, `/api/predict`, `/api/statistics`.

### Manual Browser Verification
1. Start Flask server on port 5000 (`python app.py`).
2. Test Login flow (`admin@dropoutguard.ai` / `admin123`).
3. Verify Dashboard KPIs, Donut chart, Line chart, High-Risk table, Attention cards.
4. Test Students page filtering, searching, sorting, and pagination.
5. Open Student Profile and verify metric cards, charts, and intervention actions.
6. Test Risk Prediction page with manual input and 1-Click Judge Presets (High, Medium, Low Risk).
7. Verify Analytics page and live scikit-learn metrics.
