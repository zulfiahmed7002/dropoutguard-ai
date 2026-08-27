/**
 * DropoutGuard AI - Dashboard Logic
 * Initializes KPIs, Chart.js Donut & Line charts, and populates High-Risk lists.
 */

document.addEventListener('DOMContentLoaded', () => {
  loadDashboardData();
});

let distributionChartInstance = null;
let trendChartInstance = null;

async function loadDashboardData() {
  try {
    const response = await fetch('/api/statistics');
    if (!response.ok) throw new Error('Failed to load retention statistics');
    const data = await response.json();

    // 1. Update Top KPI Cards
    document.getElementById('kpi-total-val').innerText = data.total_students || 0;
    document.getElementById('kpi-high-val').innerText = data.high_risk_count || 0;
    document.getElementById('kpi-med-val').innerText = data.med_risk_count || 0;
    document.getElementById('kpi-low-val').innerText = data.low_risk_count || 0;

    document.getElementById('kpi-high-pct').innerText = `${data.high_risk_pct}%`;
    document.getElementById('kpi-med-pct').innerText = `${data.med_risk_pct}%`;
    document.getElementById('kpi-low-pct').innerText = `${data.low_risk_pct}%`;

    // 2. Render Risk Distribution Donut Chart
    renderDistributionChart(data.low_risk_count, data.med_risk_count, data.high_risk_count);

    // 3. Render Retention Risk Trend Line Chart
    renderTrendChart(data.monthly_trends);

    // 4. Render Students Needing Attention (Top 5 Priority)
    renderAttentionList(data.attention_students);

    // 5. Load High Risk Students Table
    loadHighRiskTable();

  } catch (err) {
    console.error('Error loading dashboard:', err);
    showToast('Failed to load live retention metrics', 'error');
  }
}

function renderDistributionChart(low, med, high) {
  const ctx = document.getElementById('distributionChart');
  if (!ctx) return;

  if (distributionChartInstance) {
    distributionChartInstance.destroy();
  }

  distributionChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Low Risk', 'Medium Risk', 'High Risk'],
      datasets: [{
        data: [low || 0, med || 0, high || 0],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        hoverBackgroundColor: ['#059669', '#d97706', '#dc2626'],
        borderWidth: 3,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 16,
            font: { family: 'Inter', size: 12, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: '#0f172a',
          titleFont: { family: 'Inter', size: 13 },
          bodyFont: { family: 'Inter', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              const val = context.raw || 0;
              const total = (low + med + high) || 1;
              const pct = ((val / total) * 100).toFixed(1);
              return ` ${context.label}: ${val} students (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function renderTrendChart(trends) {
  const ctx = document.getElementById('trendChart');
  if (!ctx) return;

  if (trendChartInstance) {
    trendChartInstance.destroy();
  }

  const labels = trends && trends.length > 0 ? trends.map(t => t.month) : ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
  const riskScores = trends && trends.length > 0 ? trends.map(t => t.avg_risk) : [32, 34, 38, 42, 39, 36];
  const attendance = trends && trends.length > 0 ? trends.map(t => t.avg_att) : [84, 82, 79, 76, 78, 81];

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Average Predicted Risk (%)',
          data: riskScores,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.08)',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#ef4444'
        },
        {
          label: 'Average Attendance (%)',
          data: attendance,
          borderColor: '#2563eb',
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.35,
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

function renderAttentionList(students) {
  const container = document.getElementById('attention-list-container');
  if (!container) return;

  if (!students || students.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);">No urgent attention alerts</div>`;
    return;
  }

  container.innerHTML = students.map(s => `
    <div class="attention-item">
      <div class="attention-left">
        <div class="student-avatar-mini" style="background:var(--risk-high-bg);color:var(--risk-high);">
          ${s.name.substring(0, 2).toUpperCase()}
        </div>
        <div class="attention-info">
          <div class="name">${s.name}</div>
          <div class="meta">${s.department} &bull; ${s.year} &bull; Att: ${s.attendance}%</div>
          <div class="risk-indicator">
            <i data-lucide="alert-circle" style="width:12px;height:12px;"></i>
            <span>${s.primary_factor || 'High Dropout Risk'}</span>
          </div>
        </div>
      </div>
      <div class="attention-right">
        <div class="risk-pill">${s.risk_score}%</div>
        <a href="/student/${s.id}" class="btn btn-outline btn-sm">
          <span>View</span>
          <i data-lucide="chevron-right" style="width:14px;height:14px;"></i>
        </a>
      </div>
    </div>
  `).join('');

  if (window.lucide) {
    lucide.createIcons();
  }
}

async function loadHighRiskTable() {
  const tbody = document.getElementById('high-risk-tbody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/students?risk_level=HIGH&limit=5');
    const data = await res.json();
    const list = data.students || [];

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">
            No high-risk students found in current directory.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(s => `
      <tr>
        <td>
          <div class="student-cell">
            <div class="student-avatar-mini">
              ${s.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <span class="student-name-text">${s.name}</span>
              <span class="student-sub-text">${s.student_id}</span>
            </div>
          </div>
        </td>
        <td><span class="badge badge-neutral">${s.department}</span></td>
        <td>
          <span style="font-weight:600;${s.attendance < 60 ? 'color:var(--risk-high);' : ''}">
            ${s.attendance}%
          </span>
        </td>
        <td>
          <span style="font-weight:600;${s.gpa < 5.5 ? 'color:var(--risk-high);' : ''}">
            ${parseFloat(s.gpa).toFixed(2)}
          </span>
        </td>
        <td>
          <span style="font-weight:700;color:var(--risk-high);">
            ${s.risk_score}%
          </span>
        </td>
        <td>
          <span class="badge badge-high">
            <span class="badge-dot"></span> High
          </span>
        </td>
        <td style="text-align:right;">
          <a href="/student/${s.id}" class="btn btn-outline btn-sm">
            <span>Profile</span>
          </a>
        </td>
      </tr>
    `).join('');

  } catch (err) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;padding:24px;color:var(--risk-high);">
          Error loading high risk table.
        </td>
      </tr>
    `;
  }
}
