/**
 * DropoutGuard AI - Student Directory Logic
 * Handles searching, multi-filtering, sorting, pagination, and student enrollment.
 */

let currentPage = 1;
const pageSize = 10;
let totalPages = 1;
let debounceTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  // Check URL query parameters for initial filter (e.g. ?risk_level=HIGH)
  const urlParams = new URLSearchParams(window.location.search);
  const initialRisk = urlParams.get('risk_level');
  if (initialRisk) {
    const riskSelect = document.getElementById('filter-risk');
    if (riskSelect) riskSelect.value = initialRisk;
  }

  loadStudents();
  setupEventListeners();
});

function setupEventListeners() {
  const searchInput = document.getElementById('student-search-input');
  const deptFilter = document.getElementById('filter-dept');
  const riskFilter = document.getElementById('filter-risk');
  const sortSelect = document.getElementById('sort-by');
  const resetBtn = document.getElementById('reset-filters-btn');
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');
  const addForm = document.getElementById('add-student-form');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentPage = 1;
        loadStudents();
      }, 300);
    });
  }

  if (deptFilter) {
    deptFilter.addEventListener('change', () => {
      currentPage = 1;
      loadStudents();
    });
  }

  if (riskFilter) {
    riskFilter.addEventListener('change', () => {
      currentPage = 1;
      loadStudents();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentPage = 1;
      loadStudents();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (deptFilter) deptFilter.value = 'ALL';
      if (riskFilter) riskFilter.value = 'ALL';
      if (sortSelect) sortSelect.value = 'risk_score_desc';
      currentPage = 1;
      loadStudents();
      showToast('Filters reset', 'info');
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        loadStudents();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        loadStudents();
      }
    });
  }

  if (addForm) {
    addForm.addEventListener('submit', handleAddStudent);
  }
}

async function loadStudents() {
  const tbody = document.getElementById('students-tbody');
  if (!tbody) return;

  const search = document.getElementById('student-search-input')?.value.trim() || '';
  const dept = document.getElementById('filter-dept')?.value || 'ALL';
  const risk = document.getElementById('filter-risk')?.value || 'ALL';
  const sortVal = document.getElementById('sort-by')?.value || 'risk_score_desc';

  let sortBy = 'risk_score';
  let sortOrder = 'desc';
  if (sortVal.includes('_')) {
    const parts = sortVal.split('_');
    sortOrder = parts.pop();
    sortBy = parts.join('_');
  }

  const query = new URLSearchParams({
    page: currentPage,
    limit: pageSize,
    search: search,
    department: dept,
    risk_level: risk,
    sort_by: sortBy,
    sort_order: sortOrder
  });

  try {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:36px;color:var(--text-muted);">
          Loading student directory...
        </td>
      </tr>
    `;

    const res = await fetch(`/api/students?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to load students');
    const data = await res.json();

    const students = data.students || [];
    totalPages = data.total_pages || 1;
    const total = data.total || 0;

    // Update Pagination UI
    const startIdx = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endIdx = Math.min(currentPage * pageSize, total);
    document.getElementById('pagination-info').innerText = `Showing ${startIdx} to ${endIdx} of ${total} students`;
    document.getElementById('current-page-badge').innerText = `Page ${currentPage} of ${totalPages || 1}`;

    document.getElementById('prev-page-btn').disabled = currentPage <= 1;
    document.getElementById('next-page-btn').disabled = currentPage >= totalPages;

    if (students.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align:center;padding:48px 20px;color:var(--text-muted);">
            <i data-lucide="users" style="width:32px;height:32px;margin:0 auto 8px;display:block;opacity:0.5;"></i>
            No matching student records found.
          </td>
        </tr>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    tbody.innerHTML = students.map(s => {
      let riskBadgeClass = 'badge-low';
      if (s.risk_level === 'HIGH') riskBadgeClass = 'badge-high';
      else if (s.risk_level === 'MEDIUM') riskBadgeClass = 'badge-medium';

      return `
        <tr>
          <td>
            <div class="student-cell">
              <div class="student-avatar-mini" style="${s.risk_level === 'HIGH' ? 'background:var(--risk-high-bg);color:var(--risk-high);' : ''}">
                ${s.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <a href="/student/${s.id}" class="student-name-text" style="color:var(--text-main);font-weight:600;">
                  ${s.name}
                </a>
                <span class="student-sub-text">${s.student_id} &bull; ${s.email}</span>
              </div>
            </div>
          </td>
          <td><span class="badge badge-neutral">${s.department}</span></td>
          <td><span style="font-size:0.84rem;color:var(--text-secondary);">${s.year}</span></td>
          <td>
            <span style="font-weight:600;${s.attendance < 65 ? 'color:var(--risk-high);' : ''}">
              ${s.attendance}%
            </span>
          </td>
          <td>
            <span style="font-weight:600;${s.gpa < 5.5 ? 'color:var(--risk-high);' : ''}">
              ${parseFloat(s.gpa).toFixed(2)}
            </span>
          </td>
          <td>
            <span style="font-weight:700;font-size:0.92rem;${s.risk_level === 'HIGH' ? 'color:var(--risk-high);' : (s.risk_level === 'MEDIUM' ? 'color:var(--risk-med);' : 'color:var(--risk-low);')}">
              ${s.risk_score}%
            </span>
          </td>
          <td>
            <span class="badge ${riskBadgeClass}">
              <span class="badge-dot"></span> ${s.risk_level}
            </span>
          </td>
          <td style="text-align:right;">
            <a href="/student/${s.id}" class="btn btn-outline btn-sm">
              <span>View Profile</span>
            </a>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) {
      lucide.createIcons();
    }

  } catch (err) {
    console.error('Students error:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:24px;color:var(--risk-high);">
          Failed to load student data.
        </td>
      </tr>
    `;
  }
}

function openAddStudentModal() {
  const m = document.getElementById('add-student-modal');
  if (m) m.classList.add('active');
}

function closeAddStudentModal() {
  const m = document.getElementById('add-student-modal');
  if (m) m.classList.remove('active');
}

async function handleAddStudent(e) {
  e.preventDefault();
  const saveBtn = document.getElementById('save-student-btn');
  saveBtn.disabled = true;
  saveBtn.innerHTML = `<span>Analyzing with ML Model...</span>`;

  const payload = {
    name: document.getElementById('m_name').value.trim(),
    student_id: document.getElementById('m_student_id').value.trim(),
    department: document.getElementById('m_department').value,
    year: document.getElementById('m_year').value,
    attendance: parseFloat(document.getElementById('m_attendance').value),
    gpa: parseFloat(document.getElementById('m_gpa').value),
    internal_marks: parseFloat(document.getElementById('m_internal').value),
    assignment_completion: parseFloat(document.getElementById('m_assignments').value),
    failed_subjects: parseInt(document.getElementById('m_failed').value, 10),
    study_hours: parseFloat(document.getElementById('m_study_hours').value),
    participation: document.getElementById('m_participation').value
  };

  try {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to save student record');
    }

    showToast(`Student ${payload.name} enrolled. Predicted Risk: ${data.analysis.risk_score}% (${data.analysis.risk_level})`, 'success');
    closeAddStudentModal();
    document.getElementById('add-student-form').reset();
    currentPage = 1;
    loadStudents();

  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = `<i data-lucide="check" style="width:16px;height:16px;"></i><span>Save & Analyze Risk</span>`;
    if (window.lucide) lucide.createIcons();
  }
}
