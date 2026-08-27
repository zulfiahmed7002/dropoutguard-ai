/**
 * DropoutGuard AI - Global Application Helpers
 * Toast notifications, sidebar toggle, modal controls, and utility formatters.
 */

// Mobile Sidebar Toggle
document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.getElementById('mobile-toggle');
  const sidebar = document.getElementById('sidebar');

  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== mobileToggle) {
        sidebar.classList.remove('open');
      }
    });
  }
});

/**
 * Display a modern Toast Notification
 * @param {string} message - Text to show
 * @param {'success'|'error'|'warning'|'info'} type - Type of toast
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-octagon';
  if (type === 'warning') iconName = 'alert-triangle';

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <div class="toast-message">${message}</div>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;

  container.appendChild(toast);
  if (window.lucide) {
    lucide.createIcons();
  }

  setTimeout(() => {
    toast.classList.add('toast-hiding');
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 250);
  }, 4000);
}

// Modal Helpers
function showProfileModal() {
  const m = document.getElementById('profile-modal');
  if (m) m.classList.add('active');
}

function closeProfileModal() {
  const m = document.getElementById('profile-modal');
  if (m) m.classList.remove('active');
}

// Global utility for badge markup
function getRiskBadgeMarkup(level, score) {
  const lvl = (level || 'LOW').toUpperCase();
  let badgeClass = 'badge-low';
  if (lvl === 'HIGH') badgeClass = 'badge-high';
  else if (lvl === 'MEDIUM') badgeClass = 'badge-medium';

  return `<span class="badge ${badgeClass}"><span class="badge-dot"></span>${lvl} RISK (${score || 0}%)</span>`;
}
