"""
DropoutGuard AI - Automated End-to-End Test Suite
Tests all routes, REST APIs, ML predictions, and SQLite transactions.
"""

import sys
import os
import json

# Ensure app can be imported
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from app import app, get_db_connection

def run_tests():
    print("==================================================")
    print(" Running DropoutGuard AI End-to-End Test Suite")
    print("==================================================")
    client = app.test_client()
    passed = 0
    total = 0

    def assert_test(name, condition, extra=""):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f"[PASS] {name} {extra}")
        else:
            print(f"[FAIL] {name} {extra}")
            assert False, f"Test failed: {name}"

    # 1. Test Login Page (GET)
    res = client.get('/login')
    assert_test("GET /login returns 200", res.status_code == 200)

    # 2. Test Login Authentication (POST)
    res = client.post('/login', json={"email": "admin@dropoutguard.ai", "password": "wrongpassword"})
    assert_test("POST /login with invalid password returns 400", res.status_code == 400)

    res = client.post('/login', json={"email": "admin@dropoutguard.ai", "password": "admin123"})
    assert_test("POST /login with demo credentials returns 200", res.status_code == 200 and res.json.get("success") is True)

    # With session logged in
    with client.session_transaction() as sess:
        sess['logged_in'] = True
        sess['user_email'] = 'admin@dropoutguard.ai'
        sess['user_name'] = 'Prof. Admin'

    # 3. Test View Routes
    res = client.get('/dashboard')
    assert_test("GET /dashboard returns 200", res.status_code == 200)

    res = client.get('/students')
    assert_test("GET /students returns 200", res.status_code == 200)

    # Get first student id from DB
    conn = get_db_connection()
    first_student = conn.execute("SELECT id FROM students ORDER BY id ASC LIMIT 1").fetchone()
    first_id = first_student['id'] if first_student else 1
    conn.close()

    res = client.get(f'/student/{first_id}')
    assert_test(f"GET /student/{first_id} returns 200", res.status_code == 200)

    res = client.get('/predict')
    assert_test("GET /predict returns 200", res.status_code == 200)

    res = client.get('/analytics')
    assert_test("GET /analytics returns 200", res.status_code == 200)

    # 4. Test API: /api/statistics
    res = client.get('/api/statistics')
    assert_test("GET /api/statistics returns 200", res.status_code == 200)
    data = res.json
    assert_test("Statistics has total_students > 0", data.get("total_students", 0) > 0, f"(count={data.get('total_students')})")
    assert_test("Statistics includes ML metrics", "accuracy" in data.get("ml_metrics", {}), f"(acc={data.get('ml_metrics', {}).get('accuracy')}%)")

    # 5. Test API: /api/students (GET with filters)
    res = client.get('/api/students?limit=5&sort_by=risk_score&sort_order=desc')
    assert_test("GET /api/students returns 200", res.status_code == 200)
    students = res.json.get("students", [])
    assert_test("Returned students list length == 5", len(students) == 5)

    # Filter High Risk
    res = client.get('/api/students?risk_level=HIGH')
    high_students = res.json.get("students", [])
    assert_test("High risk filter returns only HIGH risk", all(s["risk_level"] == "HIGH" for s in high_students))

    # 6. Test API: /api/predict (POST)
    # High Risk Scenario
    high_payload = {
        "name": "Test High Risk",
        "department": "CSE",
        "year": "2nd Year",
        "attendance": 45.0,
        "gpa": 4.2,
        "internal_marks": 35.0,
        "assignment_completion": 30.0,
        "failed_subjects": 3,
        "study_hours": 4.0,
        "participation": "Low"
    }
    res = client.post('/api/predict', json=high_payload)
    assert_test("POST /api/predict (High Risk) returns 200", res.status_code == 200)
    pred_high = res.json
    assert_test("High risk scenario predicted as HIGH", pred_high["risk_level"] == "HIGH", f"(score={pred_high['risk_score']}%)")
    assert_test("High risk has key risk indicators", len(pred_high["key_factors"]) > 0)
    assert_test("High risk has intervention recommendations", len(pred_high["recommendations"]) > 0)

    # Low Risk Scenario
    low_payload = {
        "name": "Test Low Risk",
        "department": "AI&DS",
        "year": "3rd Year",
        "attendance": 96.0,
        "gpa": 9.2,
        "internal_marks": 94.0,
        "assignment_completion": 98.0,
        "failed_subjects": 0,
        "study_hours": 25.0,
        "participation": "High"
    }
    res = client.post('/api/predict', json=low_payload)
    assert_test("POST /api/predict (Low Risk) returns 200", res.status_code == 200)
    pred_low = res.json
    assert_test("Low risk scenario predicted as LOW", pred_low["risk_level"] == "LOW", f"(score={pred_low['risk_score']}%)")

    # 7. Test API: /api/students (POST - Create Student)
    new_student_payload = {
        "name": "Kiran Rathod",
        "department": "IT",
        "year": "1st Year",
        "attendance": 55.0,
        "gpa": 5.2,
        "internal_marks": 48.0,
        "assignment_completion": 52.0,
        "failed_subjects": 2,
        "study_hours": 6.0,
        "participation": "Low"
    }
    res = client.post('/api/students', json=new_student_payload)
    assert_test("POST /api/students creates student", res.status_code == 201)
    new_student_id = res.json.get("student_id")

    # 8. Test API: /api/students/<id>/interventions (POST)
    itv_payload = {
        "type": "Faculty Counselling",
        "status": "Scheduled",
        "faculty": "Prof. Admin",
        "notes": "Discussed attendance deficit and mapped out tutoring sessions."
    }
    res = client.post(f'/api/students/{new_student_id}/interventions', json=itv_payload)
    assert_test("POST /api/students/<id>/interventions returns 201", res.status_code == 201)

    # 9. Test API: /api/demo-scenarios
    res = client.get('/api/demo-scenarios')
    assert_test("GET /api/demo-scenarios returns 200", res.status_code == 200)
    assert_test("Returns 3 demo scenarios", len(res.json.get("scenarios", [])) == 3)

    print("==================================================")
    print(f" ALL {passed}/{total} TESTS PASSED SUCCESSFULLY!")
    print("==================================================")

if __name__ == '__main__':
    run_tests()
