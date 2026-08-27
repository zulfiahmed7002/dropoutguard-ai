/**
 * DropoutGuard AI - Interactive Risk Prediction Logic
 * Evaluates student features with Random Forest, animates circular gauge,
 * renders key risk indicators, and generates tailored interventions.
 */

let lastPredictionPayload = null;
let lastPredictionResult = null;

const DEMO_PRESETS = {
  high: {
    name: "Arun Kumar",
    department: "CSE",
    year: "2nd Year",
    attendance: 48.0,
    gpa: 4.5,
    internal_marks: 38.0,
    assignment_completion: 35.0,
    failed_subjects: 3,
    study_hours: 4.5,
    participation: "Low"
  },
  medium: {
    name: "Rahul Kumar",
    department: "ECE",
    year: "1st Year",
    attendance: 68.0,
    gpa: 6.2,
    internal_marks: 60.0,
    assignment_completion: 62.0,
    failed_subjects: 1,
    study_hours: 9.0,
    participation: "Medium"
  },
  low: {
    name: "Ananya Patel",
    department: "AI&DS",
    year: "2nd Year",
    attendance: 94.0,
    gpa: 8.9,
    internal_marks: 91.0,
    assignment_completion: 96.0,
    failed_subjects: 0,
    study_hours: 24.0,
    participation: "High"
  }
};

function loadScenario(type) {
  const data = DEMO_PRESETS[type];
  if (!data) return;

  document.getElementById('p_name').value = data.name;
  document.getElementById('p_department').value = data.department;
  document.getElementById('p_year').value = data.year;
  document.getElementById('p_attendance').value = data.attendance;
  document.getElementById('p_gpa').value = data.gpa;
  document.getElementById('p_internal').value = data.internal_marks;
  document.getElementById('p_assignments').value = data.assignment_completion;
  document.getElementById('p_failed').value = data.failed_subjects;
  document.getElementById('p_study_hours').value = data.study_hours;
  document.getElementById('p_participation').value = data.participation;

  showToast(`Loaded ${data.name} (${type.toUpperCase()} Risk Preset)`, 'info');

  // Trigger instant analysis for seamless demo
  const form = document.getElementById('predict-form');
  if (form) {
    runPrediction(new Event('submit'));
  }
}

function resetPredictForm() {
  document.getElementById('predict-form').reset();
  document.getElementById('result-empty-state').style.display = 'block';
  document.getElementById('result-content-view').style.display = 'none';
  document.getElementById('result-status-badge').innerHTML = `<span class="badge badge-neutral">Ready to Analyze</span>`;
  lastPredictionPayload = null;
  lastPredictionResult = null;
}

async function runPrediction(e) {
  if (e && e.preventDefault) e.preventDefault();

  const btn = document.getElementById('predict-btn');
  btn.disabled = true;
  btn.innerHTML = `<span>Evaluating ML Model...</span>`;

  const payload = {
    name: document.getElementById('p_name').value.trim() || 'Demo Student',
    department: document.getElementById('p_department').value,
    year: document.getElementById('p_year').value,
    attendance: parseFloat(document.getElementById('p_attendance').value),
    gpa: parseFloat(document.getElementById('p_gpa').value),
    internal_marks: parseFloat(document.getElementById('p_internal').value),
    assignment_completion: parseFloat(document.getElementById('p_assignments').value),
    failed_subjects: parseInt(document.getElementById('p_failed').value, 10) || 0,
    study_hours: parseFloat(document.getElementById('p_study_hours').value),
    participation: document.getElementById('p_participation').value
  };

  lastPredictionPayload = payload;

  try {
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Prediction failed');

    lastPredictionResult = data;
    renderPredictionResult(data, payload);
    showToast(`Prediction complete: ${data.risk_score}% (${data.risk_level} RISK)`, data.risk_level === 'HIGH' ? 'warning' : 'success');

  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="sparkles" style="width:18px;height:18px;"></i><span>Analyze Risk</span>`;
    if (window.lucide) lucide.createIcons();
  }
}

function renderPredictionResult(res, payload) {
  document.getElementById('result-empty-state').style.display = 'none';
  const contentView = document.getElementById('result-content-view');
  contentView.style.display = 'block';

  // 1. Update Gauge & Score
  const score = res.risk_score || 0;
  const scoreText = document.getElementById('res-score-text');
  scoreText.innerText = `${score}%`;
  scoreText.style.color = res.risk_color;

  // Animate SVG Gauge
  const circle = document.getElementById('gauge-progress-circle');
  const circumference = 2 * Math.PI * 72; // ~452.39
  const offset = circumference - (score / 100) * circumference;
  circle.style.stroke = res.risk_color;
  circle.style.strokeDashoffset = offset;

  // 2. Update Risk Tier Badge
  let badgeClass = 'badge-low';
  if (res.risk_level === 'HIGH') badgeClass = 'badge-high';
  else if (res.risk_level === 'MEDIUM') badgeClass = 'badge-medium';

  document.getElementById('res-tier-badge').innerHTML = `
    <span class="badge ${badgeClass}" style="font-size:0.88rem;padding:6px 16px;">
      <span class="badge-dot"></span> ${res.risk_level} RISK
    </span>
  `;

  document.getElementById('result-status-badge').innerHTML = `
    <span class="badge ${badgeClass}">${res.risk_level} RISK</span>
  `;

  document.getElementById('res-student-meta').innerText = `
    Student: ${payload.name} (${payload.department}, ${payload.year})
  `;

  // 3. Render Key Risk Indicators (Why is this student at risk?)
  const factorsContainer = document.getElementById('res-factors-list');
  const factors = res.key_factors || [];

  factorsContainer.innerHTML = factors.map(f => {
    let barClass = 'positive';
    if (f.severity === 'High') barClass = 'high';
    else if (f.severity === 'Medium') barClass = 'medium';
    else if (f.severity === 'Low') barClass = 'low';

    return `
      <div class="factor-item">
        <div class="factor-header">
          <span class="factor-title">${f.title}</span>
          <span class="factor-value">${f.value}</span>
        </div>
        <p class="factor-desc">${f.description}</p>
        <div class="factor-bar-bg">
          <div class="factor-bar-fill ${barClass}" style="width: ${f.contribution_pct || 50}%;"></div>
        </div>
      </div>
    `;
  }).join('');

  // 4. Render Recommended Early Intervention
  const recContainer = document.getElementById('res-recommendations-list');
  const recs = res.recommendations || [];

  recContainer.innerHTML = recs.map(r => {
    let itemClass = 'standard';
    let icon = 'check-circle';
    if (r.priority === 'Urgent') {
      itemClass = 'urgent';
      icon = 'alert-triangle';
    } else if (r.priority === 'High' || r.priority === 'Medium') {
      itemClass = 'high';
      icon = 'calendar';
    }

    return `
      <div class="intervention-item ${itemClass}">
        <i data-lucide="${icon}" style="width:16px;height:16px;flex-shrink:0;margin-top:2px;"></i>
        <div class="intervention-content">
          <h4>${r.title}</h4>
          <p>${r.detail}</p>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) {
    lucide.createIcons();
  }
}

async function savePredictionToDirectory() {
  if (!lastPredictionPayload) {
    showToast('Please run a prediction first.', 'warning');
    return;
  }

  const btn = document.getElementById('save-to-db-btn');
  btn.disabled = true;
  btn.innerHTML = `<span>Saving to Directory...</span>`;

  try {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lastPredictionPayload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to save student');

    showToast(`Student ${lastPredictionPayload.name} saved to directory successfully!`, 'success');
    btn.innerHTML = `<i data-lucide="check" style="width:16px;height:16px;"></i><span>Saved to Directory</span>`;

  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="user-check" style="width:16px;height:16px;"></i><span>Save to Directory</span>`;
  }

  if (window.lucide) lucide.createIcons();
}
