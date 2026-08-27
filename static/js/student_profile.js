/**
 * DropoutGuard AI - Student Profile View Logic
 * Renders individual trajectory charts and handles intervention logging.
 */

let studentChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  renderStudentHistoryChart();
});

function renderStudentHistoryChart() {
  const ctx = document.getElementById('studentTrendChart');
  if (!ctx) return;

  const history = window.STUDENT_HISTORY || [];
  const labels = history.length > 0 ? history.map(h => h.month) : ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
  const riskScores = history.length > 0 ? history.map(h => h.risk_score) : [45, 52, 60, 72, 79, 87];
  const attendance = history.length > 0 ? history.map(h => h.attendance) : [78, 74, 69, 62, 59, 58];
  const gpa = history.length > 0 ? history.map(h => h.gpa) : [6.8, 6.5, 6.2, 5.9, 5.8, 5.7];

  studentChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Predicted Dropout Risk (%)',
          data: riskScores,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.08)',
          borderWidth: 2.5,
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#ef4444'
        },
        {
          label: 'Attendance Rate (%)',
          data: attendance,
          borderColor: '#2563eb',
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderDash: [4, 4],
          tension: 0.3,
          pointRadius: 3,
          pointBackgroundColor: '#2563eb'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: 0,
          max: 100,
          grid: { color: '#f1f5f9' },
          ticks: {
            font: { family: 'Inter', size: 11 },
            callback: function(v) { return v + '%'; }
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Inter', size: 11 } }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            font: { family: 'Inter', size: 11 }
          }
        },
        tooltip: {
          backgroundColor: '#0f172a',
          cornerRadius: 8,
          padding: 10
        }
      }
    }
  });
}

function openInterventionModal() {
  const m = document.getElementById('intervention-modal');
  if (m) m.classList.add('active');
}

function closeInterventionModal() {
  const m = document.getElementById('intervention-modal');
  if (m) m.classList.remove('active');
}

async function submitIntervention(e, studentId) {
  e.preventDefault();
  const btn = document.getElementById('save-itv-btn');
  btn.disabled = true;
  btn.innerHTML = `<span>Saving log...</span>`;

  const payload = {
    type: document.getElementById('itv_type').value,
    status: document.getElementById('itv_status').value,
    faculty: document.getElementById('itv_faculty').value.trim(),
    notes: document.getElementById('itv_notes').value.trim()
  };

  try {
    const res = await fetch(`/api/students/${studentId}/interventions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to record intervention');

    showToast('Intervention recorded successfully.', 'success');
    closeInterventionModal();
    document.getElementById('intervention-form').reset();

    // Re-render interventions container dynamically
    const container = document.getElementById('interventions-container');
    if (container && data.interventions) {
      container.innerHTML = data.interventions.map(itv => `
        <div style="padding:12px 14px;border:1px solid var(--border-subtle);border-radius:var(--radius-md);background:#ffffff;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:600;font-size:0.86rem;color:var(--text-main);">${itv.type}</span>
            <span class="badge ${itv.status === 'Completed' ? 'badge-low' : 'badge-medium'}" style="font-size:0.7rem;">${itv.status}</span>
          </div>
          <p style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:6px;">${itv.notes}</p>
          <div style="font-size:0.72rem;color:var(--text-muted);display:flex;justify-content:space-between;">
            <span>By: ${itv.faculty}</span>
            <span>${(itv.created_at || '').substring(0, 10)}</span>
          </div>
        </div>
      `).join('');
    }

  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="check" style="width:16px;height:16px;"></i><span>Save Intervention Log</span>`;
    if (window.lucide) lucide.createIcons();
  }
}
