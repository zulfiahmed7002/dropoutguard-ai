"""
DropoutGuard AI - SQLite Database Initialization & Realistic Seeding
Creates schema for students, interventions, and risk tracking, and seeds sample data.
"""

import os
import sqlite3
import json
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_DIR = os.path.join(BASE_DIR, 'database')
os.makedirs(DB_DIR, exist_ok=True)
DB_PATH = os.path.join(DB_DIR, 'dropoutguard.db')


from app import analyze_student_risk

def compute_risk_logic(attendance, gpa, internal_marks, assignment_completion, failed_subjects, study_hours, participation):
    """
    Consistent inference logic for seeding, calling app's analyze_student_risk.
    Returns (risk_score, risk_level, key_factors).
    """
    res = analyze_student_risk({
        "attendance": attendance,
        "gpa": gpa,
        "internal_marks": internal_marks,
        "assignment_completion": assignment_completion,
        "failed_subjects": failed_subjects,
        "study_hours": study_hours,
        "participation": participation
    })
    return res["risk_score"], res["risk_level"], res["key_factors"]


SAMPLE_STUDENTS = [
    {
        "student_id": "STU101",
        "name": "Arun Kumar",
        "email": "arun.kumar@university.edu",
        "department": "CSE",
        "year": "2nd Year",
        "attendance": 54.0,
        "gpa": 5.4,
        "internal_marks": 45.0,
        "assignment_completion": 42.0,
        "failed_subjects": 2,
        "study_hours": 5.0,
        "participation": "Low"
    },
    {
        "student_id": "STU102",
        "name": "Priya Sharma",
        "email": "priya.sharma@university.edu",
        "department": "ECE",
        "year": "3rd Year",
        "attendance": 61.0,
        "gpa": 5.8,
        "internal_marks": 48.0,
        "assignment_completion": 50.0,
        "failed_subjects": 1,
        "study_hours": 6.5,
        "participation": "Low"
    },
    {
        "student_id": "STU103",
        "name": "Rahul Kumar",
        "email": "rahul.k@university.edu",
        "department": "CSE",
        "year": "1st Year",
        "attendance": 72.0,
        "gpa": 6.4,
        "internal_marks": 64.0,
        "assignment_completion": 68.0,
        "failed_subjects": 1,
        "study_hours": 11.0,
        "participation": "Medium"
    },
    {
        "student_id": "STU104",
        "name": "Ananya Patel",
        "email": "ananya.patel@university.edu",
        "department": "AI&DS",
        "year": "2nd Year",
        "attendance": 94.0,
        "gpa": 8.9,
        "internal_marks": 91.0,
        "assignment_completion": 96.0,
        "failed_subjects": 0,
        "study_hours": 24.0,
        "participation": "High"
    },
    {
        "student_id": "STU105",
        "name": "Vikram Singh",
        "email": "vikram.singh@university.edu",
        "department": "ME",
        "year": "3rd Year",
        "attendance": 48.0,
        "gpa": 4.6,
        "internal_marks": 38.0,
        "assignment_completion": 35.0,
        "failed_subjects": 3,
        "study_hours": 4.0,
        "participation": "Low"
    },
    {
        "student_id": "STU106",
        "name": "Sneha Reddy",
        "email": "sneha.r@university.edu",
        "department": "IT",
        "year": "2nd Year",
        "attendance": 88.0,
        "gpa": 7.9,
        "internal_marks": 82.0,
        "assignment_completion": 85.0,
        "failed_subjects": 0,
        "study_hours": 18.0,
        "participation": "High"
    },
    {
        "student_id": "STU107",
        "name": "Dev Verma",
        "email": "dev.verma@university.edu",
        "department": "CE",
        "year": "4th Year",
        "attendance": 52.0,
        "gpa": 5.1,
        "internal_marks": 42.0,
        "assignment_completion": 40.0,
        "failed_subjects": 2,
        "study_hours": 5.5,
        "participation": "Low"
    },
    {
        "student_id": "STU108",
        "name": "Tanvi Iyer",
        "email": "tanvi.iyer@university.edu",
        "department": "CSE",
        "year": "1st Year",
        "attendance": 96.0,
        "gpa": 9.3,
        "internal_marks": 94.0,
        "assignment_completion": 98.0,
        "failed_subjects": 0,
        "study_hours": 26.0,
        "participation": "High"
    },
    {
        "student_id": "STU109",
        "name": "Manish Gupta",
        "email": "manish.g@university.edu",
        "department": "ECE",
        "year": "2nd Year",
        "attendance": 68.0,
        "gpa": 6.2,
        "internal_marks": 60.0,
        "assignment_completion": 62.0,
        "failed_subjects": 1,
        "study_hours": 9.0,
        "participation": "Medium"
    },
    {
        "student_id": "STU110",
        "name": "Rhea Kapoor",
        "email": "rhea.kapoor@university.edu",
        "department": "AI&DS",
        "year": "3rd Year",
        "attendance": 76.0,
        "gpa": 6.9,
        "internal_marks": 70.0,
        "assignment_completion": 75.0,
        "failed_subjects": 0,
        "study_hours": 14.0,
        "participation": "Medium"
    },
    {
        "student_id": "STU111",
        "name": "Rohan Deshmukh",
        "email": "rohan.d@university.edu",
        "department": "ME",
        "year": "1st Year",
        "attendance": 44.0,
        "gpa": 4.2,
        "internal_marks": 36.0,
        "assignment_completion": 30.0,
        "failed_subjects": 4,
        "study_hours": 3.0,
        "participation": "Low"
    },
    {
        "student_id": "STU112",
        "name": "Pooja Malhotra",
        "email": "pooja.m@university.edu",
        "department": "IT",
        "year": "4th Year",
        "attendance": 91.0,
        "gpa": 8.5,
        "internal_marks": 87.0,
        "assignment_completion": 90.0,
        "failed_subjects": 0,
        "study_hours": 20.0,
        "participation": "High"
    },
    {
        "student_id": "STU113",
        "name": "Kavya Nair",
        "email": "kavya.nair@university.edu",
        "department": "CSE",
        "year": "3rd Year",
        "attendance": 64.0,
        "gpa": 5.9,
        "internal_marks": 55.0,
        "assignment_completion": 58.0,
        "failed_subjects": 1,
        "study_hours": 8.0,
        "participation": "Low"
    },
    {
        "student_id": "STU114",
        "name": "Ishaan Rao",
        "email": "ishaan.rao@university.edu",
        "department": "ECE",
        "year": "2nd Year",
        "attendance": 84.0,
        "gpa": 7.6,
        "internal_marks": 78.0,
        "assignment_completion": 80.0,
        "failed_subjects": 0,
        "study_hours": 16.0,
        "participation": "Medium"
    },
    {
        "student_id": "STU115",
        "name": "Chetan Bose",
        "email": "chetan.bose@university.edu",
        "department": "CE",
        "year": "1st Year",
        "attendance": 58.0,
        "gpa": 5.3,
        "internal_marks": 46.0,
        "assignment_completion": 48.0,
        "failed_subjects": 2,
        "study_hours": 6.0,
        "participation": "Low"
    },
    {
        "student_id": "STU116",
        "name": "Shreya Menon",
        "email": "shreya.m@university.edu",
        "department": "AI&DS",
        "year": "1st Year",
        "attendance": 90.0,
        "gpa": 8.3,
        "internal_marks": 85.0,
        "assignment_completion": 89.0,
        "failed_subjects": 0,
        "study_hours": 21.0,
        "participation": "High"
    },
    {
        "student_id": "STU117",
        "name": "Nikhil Bhatia",
        "email": "nikhil.b@university.edu",
        "department": "CSE",
        "year": "4th Year",
        "attendance": 70.0,
        "gpa": 6.5,
        "internal_marks": 63.0,
        "assignment_completion": 66.0,
        "failed_subjects": 0,
        "study_hours": 12.0,
        "participation": "Medium"
    },
    {
        "student_id": "STU118",
        "name": "Divya Saxena",
        "email": "divya.saxena@university.edu",
        "department": "IT",
        "year": "3rd Year",
        "attendance": 50.0,
        "gpa": 4.9,
        "internal_marks": 40.0,
        "assignment_completion": 38.0,
        "failed_subjects": 3,
        "study_hours": 4.5,
        "participation": "Low"
    },
    {
        "student_id": "STU119",
        "name": "Aarav Pillai",
        "email": "aarav.pillai@university.edu",
        "department": "ECE",
        "year": "1st Year",
        "attendance": 93.0,
        "gpa": 8.7,
        "internal_marks": 89.0,
        "assignment_completion": 92.0,
        "failed_subjects": 0,
        "study_hours": 22.0,
        "participation": "High"
    },
    {
        "student_id": "STU120",
        "name": "Siddharth Joshi",
        "email": "siddharth.j@university.edu",
        "department": "ME",
        "year": "2nd Year",
        "attendance": 66.0,
        "gpa": 6.1,
        "internal_marks": 58.0,
        "assignment_completion": 60.0,
        "failed_subjects": 1,
        "study_hours": 8.5,
        "participation": "Medium"
    }
]


def init_database():
    """
    Initialize SQLite tables and insert seed students and sample interventions.
    """
    print(f"[*] Initializing SQLite database at: {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Create students table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        department TEXT NOT NULL,
        year TEXT NOT NULL,
        attendance REAL NOT NULL,
        gpa REAL NOT NULL,
        internal_marks REAL NOT NULL,
        assignment_completion REAL NOT NULL,
        failed_subjects INTEGER NOT NULL,
        study_hours REAL NOT NULL,
        participation TEXT NOT NULL,
        risk_score REAL NOT NULL,
        risk_level TEXT NOT NULL,
        key_factors TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Create interventions table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS interventions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        notes TEXT NOT NULL,
        status TEXT NOT NULL,
        faculty TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_id) REFERENCES students(id)
    )
    """)

    # Create risk history tracking table (for trend analysis)
    cur.execute("""
    CREATE TABLE IF NOT EXISTS risk_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        month TEXT NOT NULL,
        risk_score REAL NOT NULL,
        attendance REAL NOT NULL,
        gpa REAL NOT NULL,
        FOREIGN KEY(student_id) REFERENCES students(id)
    )
    """)

    # Clear existing data to ensure clean seeding
    cur.execute("DELETE FROM interventions")
    cur.execute("DELETE FROM risk_history")
    cur.execute("DELETE FROM students")
    try:
        cur.execute("DELETE FROM sqlite_sequence WHERE name IN ('students', 'interventions', 'risk_history')")
    except sqlite3.OperationalError:
        pass

    # Insert sample students
    print(f"[*] Seeding {len(SAMPLE_STUDENTS)} realistic student records...")
    for s in SAMPLE_STUDENTS:
        risk_score, risk_level, factors = compute_risk_logic(
            s["attendance"], s["gpa"], s["internal_marks"],
            s["assignment_completion"], s["failed_subjects"],
            s["study_hours"], s["participation"]
        )

        cur.execute("""
        INSERT INTO students (
            student_id, name, email, department, year,
            attendance, gpa, internal_marks, assignment_completion,
            failed_subjects, study_hours, participation,
            risk_score, risk_level, key_factors, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-30 days'), datetime('now'))
        """, (
            s["student_id"], s["name"], s["email"], s["department"], s["year"],
            s["attendance"], s["gpa"], s["internal_marks"], s["assignment_completion"],
            s["failed_subjects"], s["study_hours"], s["participation"],
            risk_score, risk_level, json.dumps(factors)
        ))

        db_student_id = cur.lastrowid

        # Insert historical trend months for each student
        months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"]
        for idx, m in enumerate(months):
            delta = (len(months) - 1 - idx)
            # simulate slight drift
            hist_score = max(5.0, min(95.0, risk_score - (delta * (1.5 if risk_level == 'HIGH' else -0.5))))
            hist_att = max(30.0, min(100.0, s["attendance"] + (delta * (1.2 if risk_level == 'HIGH' else -0.4))))
            hist_gpa = max(2.0, min(10.0, s["gpa"] + (delta * (0.08 if risk_level == 'HIGH' else -0.02))))
            cur.execute("""
            INSERT INTO risk_history (student_id, month, risk_score, attendance, gpa)
            VALUES (?, ?, ?, ?, ?)
            """, (db_student_id, m, round(hist_score, 1), round(hist_att, 1), round(hist_gpa, 2)))

        # Insert sample intervention for high/medium risk students
        if risk_level == "HIGH":
            cur.execute("""
            INSERT INTO interventions (student_id, type, notes, status, faculty, created_at)
            VALUES (?, ?, ?, ?, ?, datetime('now', '-5 days'))
            """, (
                db_student_id,
                "Faculty Counselling",
                f"Discussed attendance issues ({s['attendance']}%) and remedial support for {s['failed_subjects']} backlogs. Parent-teacher meeting scheduled.",
                "In Progress",
                "Dr. S. Ramanujan (HOD)"
            ))
            cur.execute("""
            INSERT INTO interventions (student_id, type, notes, status, faculty, created_at)
            VALUES (?, ?, ?, ?, ?, datetime('now', '-2 days'))
            """, (
                db_student_id,
                "Academic Mentor Assigned",
                "Assigned senior student mentor (Kiran Rao) for weekly homework review and tutoring.",
                "Completed",
                "Prof. Meenakshi"
            ))
        elif risk_level == "MEDIUM":
            cur.execute("""
            INSERT INTO interventions (student_id, type, notes, status, faculty, created_at)
            VALUES (?, ?, ?, ?, ?, datetime('now', '-10 days'))
            """, (
                db_student_id,
                "Attendance Warning Notice",
                f"Automated notification sent regarding attendance dipping to {s['attendance']}%. Student acknowledged.",
                "Completed",
                "Academic Cell"
            ))

    conn.commit()
    conn.close()
    print(f"[OK] Database initialized and seeded successfully!")


if __name__ == "__main__":
    init_database()
