// ============================================
// SHARED UTILITIES
// ============================================

export function showToast(message, type = 'default') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

export function skeletonCards(n = 3) {
    return Array.from({ length: n }, () => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-line skeleton-line--title"></div>
      <div class="skeleton skeleton-line skeleton-line--company"></div>
      <div class="skeleton skeleton-line skeleton-line--desc"></div>
      <div class="skeleton skeleton-line skeleton-line--desc2"></div>
    </div>
  `).join('');
}

export function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.round((now - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function workModeIcon(mode) {
    const icons = { remote: '🌐', hybrid: '🏢', onsite: '🏛️', any: '📍' };
    return icons[mode.toLowerCase()] || '📍';
}

export function expLabel(level) {
    const labels = {
        entry: 'Entry Level',
        mid: 'Mid Level',
        senior: 'Senior',
        lead: 'Lead / Staff',
        executive: 'Executive',
    };
    return labels[level] || level;
}

export function scoreClass(score) {
    if (score >= 80) return 'badge--success-strong';
    if (score >= 60) return 'badge--warning';
    if (score >= 40) return 'badge--neutral';
    return 'badge--subtle';
}

export function getStatusBadgeClass(status) {
    const classes = {
        'Not Applied': 'badge--not-applied',
        'Applied': 'badge--applied',
        'Rejected': 'badge--rejected',
        'Selected': 'badge--selected'
    };
    return classes[status] || 'badge--not-applied';
}

export function getSourceBadgeClass(source) {
    const classes = {
        'LinkedIn': 'badge--linkedin',
        'Naukri': 'badge--naukri',
        'Indeed': 'badge--indeed'
    };
    return classes[source] || 'badge--neutral';
}

export function jobCardHTML(job, { showScore = true, showUnsave = false } = {}) {
    const score = job.match_score ?? 0;
    const currentStatus = job.status || 'Not Applied';
    const statuses = ['Not Applied', 'Applied', 'Rejected', 'Selected'];

    const badgeClass = getSourceBadgeClass(job.source);
    const matchBadgeClass = scoreClass(score);
    const showMatchBadge = score > 0;

    return `
    <div class="job-card" data-job-id="${job.id}">
      <div class="job-card__header">
        <h3 class="job-card__title">${job.title}</h3>
        <p class="job-card__company">
          <a href="${job.apply_url}" class="job-card__company-link">${job.company}</a>
        </p>
      </div>
      <div class="job-card__meta">
        <span class="job-card__meta-item">📍 ${job.location}</span>
        <span class="job-card__meta-item">💼 ${job.work_mode}</span>
        <span class="job-card__meta-item">⏱️ ${expLabel(job.experience_level)}</span>
      </div>
      ${job.salary_range ? `<div class="job-card__salary">💰 ${job.salary_range}</div>` : ''}
      <div class="job-card__footer">
        <div class="job-card__badges">
          <span class="badge ${badgeClass}">${job.source}</span>
          ${showMatchBadge ? `<span class="badge ${matchBadgeClass}">Match: ${score}%</span>` : ''}
          <span class="badge ${getStatusBadgeClass(currentStatus)}">${currentStatus}</span>
        </div>
        <span class="job-card__time">Posted ${formatDate(job.posted_date)}</span>
      </div>
      <div class="job-card__actions">
        <button class="button button--secondary button--small js-view-details" data-job-id="${job.id}">View</button>
        ${showUnsave ? `
          <button class="button button--success button--small js-unsave" data-job-id="${job.id}">
            ✓ Saved
          </button>
        ` : `
          <button class="button button--small ${job.is_saved ? 'button--success js-unsave' : 'button--secondary js-save'}" data-job-id="${job.id}">
            ${job.is_saved ? '✓ Saved' : 'Save'}
          </button>
        `}
        <button class="button button--primary button--small" onclick="window.location.href = '${job.apply_url}'">Apply</button>
      </div>
      <div class="status-group">
        <span class="status-group__label">Application Status:</span>
        <div class="status-buttons">
          ${statuses.map(status => `
            <button class="status-button status-button--${status.toLowerCase().replace(' ', '-')} ${currentStatus === status ? 'status-button--active' : ''}" 
                    data-job-id="${job.id}" data-status="${status}">
              ${status}
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}


export async function attachSaveHandlers(navigate, currentRoute = '/dashboard') {
    // Save handler
    document.querySelectorAll('.js-save').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const jobId = btn.dataset.jobId;
            btn.disabled = true;
            try {
                await fetch(`/api/saved/${jobId}`, { method: 'POST' });
                showToast('Job saved!', 'success');
                navigate(currentRoute);
            } catch {
                showToast('Failed to save job', 'error');
                btn.disabled = false;
            }
        });
    });

    // Unsave handler
    document.querySelectorAll('.js-unsave').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const jobId = btn.dataset.jobId;
            btn.disabled = true;
            try {
                await fetch(`/api/saved/${jobId}`, { method: 'DELETE' });
                showToast('Job removed from saved', 'default');
                navigate(currentRoute);
            } catch {
                showToast('Failed to remove job', 'error');
                btn.disabled = false;
            }
        });
    });

    // View Details handler
    document.querySelectorAll('.js-view-details').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const jobId = btn.dataset.jobId;
            try {
                const res = await fetch(`/api/jobs/${jobId}`);
                const job = await res.json();
                showJobModal(job, navigate, currentRoute);
            } catch (err) {
                showToast('Failed to load job details', 'error');
            }
        });
    });

    // Status change handlers
    document.querySelectorAll('.status-button').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const jobId = btn.dataset.jobId;
            const status = btn.dataset.status;
            try {
                await fetch(`/api/jobs/${jobId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status })
                });
                showToast(`Status updated to: ${status}`, 'success');
                navigate(currentRoute);
            } catch {
                showToast('Failed to update status', 'error');
            }
        });
    });
}

function showJobModal(job, navigate, currentRoute) {
    const modal = document.getElementById('jobModal');
    const content = document.getElementById('modalContent');
    if (!modal || !content) return;

    const tags = job.tags || [];

    content.innerHTML = `
        <div class="modal__header">
            <h2 class="modal__title">${job.title}</h2>
            <p class="modal__company">
                <a href="${job.apply_url}" class="modal__company-link">${job.company}</a>
            </p>
        </div>
        <div class="modal__meta">
            <div>📍 ${job.location}</div>
            <div>💼 ${job.work_mode}</div>
            <div>⏱️ ${expLabel(job.experience_level)}</div>
            <div>💰 ${job.salary_range || 'N/A'}</div>
        </div>
        <div class="modal__section">
            <h3 class="modal__section-title">Description</h3>
            <p class="modal__description">${job.description}</p>
        </div>
        ${tags.length > 0 ? `
        <div class="modal__section">
            <h3 class="modal__section-title">Required Skills / Tags</h3>
            <div class="modal__skills">
                ${tags.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>
        ` : ''}
        <div class="modal__actions">
            <button class="button button--primary" onclick="window.location.href = '${job.apply_url}'">Apply Now</button>
            <button class="button button--${job.is_saved ? 'saved' : 'secondary'} js-modal-save" data-job-id="${job.id}">
                ${job.is_saved ? '✓ Saved' : 'Save Job'}
            </button>
            <button class="button button--secondary js-modal-close">Close</button>
        </div>
    `;

    // Modal save button event
    content.querySelector('.js-modal-save').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        try {
            if (job.is_saved) {
                await fetch(`/api/saved/${job.id}`, { method: 'DELETE' });
                showToast('Job removed from saved', 'default');
            } else {
                await fetch(`/api/saved/${job.id}`, { method: 'POST' });
                showToast('Job saved!', 'success');
            }
            closeJobModal();
            navigate(currentRoute);
        } catch {
            showToast('Action failed', 'error');
            btn.disabled = false;
        }
    });

    // Close button event
    content.querySelector('.js-modal-close').addEventListener('click', closeJobModal);

    modal.classList.add('modal-overlay--open');
}

function closeJobModal() {
    const modal = document.getElementById('jobModal');
    if (modal) modal.classList.remove('modal-overlay--open');
}

// Global modal overlay click close
document.addEventListener('click', (e) => {
    if (e.target.id === 'jobModal') {
        closeJobModal();
    }
});
