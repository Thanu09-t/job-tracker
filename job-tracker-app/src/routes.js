import { showToast, skeletonCards, jobCardHTML, attachSaveHandlers, formatDate, expLabel, getStatusBadgeClass } from './ui.js';

let currentFilters = {
    keyword: '',
    location: '',
    work_mode: '',
    experience_level: '',
    source: '',
    status: '',
    sort: 'latest'
};

let showOnlyMatches = false;

function resetFilters() {
    currentFilters = {
        keyword: '',
        location: '',
        work_mode: '',
        experience_level: '',
        source: '',
        status: '',
        sort: 'latest'
    };
    showOnlyMatches = false;
}

const testItems = [
    {
        id: 'preferences_persist',
        label: 'Preferences persist after refresh',
        howToTest: 'Set preferences in /settings, refresh page, navigate back to /settings. Preferences should be pre-filled.'
    },
    {
        id: 'match_score_correct',
        label: 'Match score calculates correctly',
        howToTest: 'Set preferences with specific keywords. Check job cards show accurate match percentage based on scoring rules.'
    },
    {
        id: 'show_matches_toggle',
        label: '"Show only matches" toggle works',
        howToTest: 'Enable toggle on /dashboard with preferences set. Only jobs above threshold should appear.'
    },
    {
        id: 'save_persists',
        label: 'Save job persists after refresh',
        howToTest: 'Save a job, refresh page, check /saved page. Job should still be saved.'
    },
    {
        id: 'apply_new_tab',
        label: 'Apply opens in new tab',
        howToTest: 'Click "Apply" button on any job card. Application URL should open in new browser tab.'
    },
    {
        id: 'status_persists',
        label: 'Status update persists after refresh',
        howToTest: 'Change job status to "Applied", refresh page. Status should remain "Applied".'
    },
    {
        id: 'status_filter',
        label: 'Status filter works correctly',
        howToTest: 'Set 2-3 jobs to "Applied" status. Filter by "Applied" in dropdown. Only applied jobs should show.'
    },
    {
        id: 'digest_top10',
        label: 'Digest generates top 10 by score',
        howToTest: 'Generate digest on /digest. Verify jobs are sorted by match score descending, top 10 shown.'
    },
    {
        id: 'digest_persists',
        label: 'Digest persists for the day',
        howToTest: 'Generate digest, refresh page, navigate away and back. Same digest should load.'
    }
];

function isValidUrl(url) {
    if (!url) return false;
    try {
        new URL(url);
        return url.startsWith('http://') || url.startsWith('https://');
    } catch {
        return false;
    }
}

// ============================================
// ROUTE DEFINITIONS
// ============================================
export const routes = {

  // ─── HOME ────────────────────────────────
  '/': {
    title: 'Home',
    render: () => `
      <div class="hero">
        <div class="hero__content">
          <h1 class="hero__headline">Stop Missing The Right Jobs.</h1>
          <p class="hero__subtext">Precision-matched job discovery delivered daily at 9AM.</p>
          <button class="hero__cta" id="cta-start">Start Tracking</button>
        </div>
      </div>
    `,
    afterRender: (navigate) => {
      document.getElementById('cta-start')?.addEventListener('click', () => navigate('/settings'));
    },
  },

  // ─── DASHBOARD ───────────────────────────
  '/dashboard': {
    title: 'Dashboard',
    render: () => `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-header__title">Dashboard</h1>
          <p class="page-header__subtitle" id="dashboard-subtitle">Discover opportunities.</p>
        </div>

        <div id="pref-banner" style="display:none;"></div>

        <!-- Filter Controls -->
        <div class="filter-bar" id="filters-container">
          <div style="margin-bottom: var(--space-sm); padding: var(--space-sm); background-color: #F0F7ED; border: 1px solid #BBF7D0; border-radius: var(--border-radius); display: flex; align-items: center; justify-content: space-between;" id="match-threshold-container">
            <label style="display: flex; align-items: center; gap: var(--space-xs); cursor: pointer; font-size: 14px; font-weight: 500;">
                <input type="checkbox" id="chk-show-matches" ${showOnlyMatches ? 'checked' : ''} style="cursor: pointer;">
                Show only jobs above my match threshold
            </label>
          </div>
          <div class="filter-row">
            <input type="text" id="filter-search" class="filter-input" placeholder="Search by title or company..." value="${currentFilters.keyword}">
            <select id="filter-location" class="filter-input">
                <option value="">All Locations</option>
            </select>
            <select id="filter-mode" class="filter-input">
                <option value="">All Modes</option>
                <option value="Remote" ${currentFilters.work_mode === 'Remote' ? 'selected' : ''}>Remote</option>
                <option value="Hybrid" ${currentFilters.work_mode === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
                <option value="Onsite" ${currentFilters.work_mode === 'Onsite' ? 'selected' : ''}>Onsite</option>
            </select>
          </div>
          <div class="filter-row">
            <select id="filter-experience" class="filter-input">
                <option value="">All Experience Levels</option>
                <option value="Fresher" ${currentFilters.experience_level === 'Fresher' ? 'selected' : ''}>Fresher</option>
                <option value="0-1" ${currentFilters.experience_level === '0-1' ? 'selected' : ''}>0-1 years</option>
                <option value="1-3" ${currentFilters.experience_level === '1-3' ? 'selected' : ''}>1-3 years</option>
                <option value="3-5" ${currentFilters.experience_level === '3-5' ? 'selected' : ''}>3-5 years</option>
            </select>
            <select id="filter-source" class="filter-input">
                <option value="">All Sources</option>
                <option value="LinkedIn" ${currentFilters.source === 'LinkedIn' ? 'selected' : ''}>LinkedIn</option>
                <option value="Naukri" ${currentFilters.source === 'Naukri' ? 'selected' : ''}>Naukri</option>
                <option value="Indeed" ${currentFilters.source === 'Indeed' ? 'selected' : ''}>Indeed</option>
            </select>
            <select id="filter-status" class="filter-input">
                <option value="">All Statuses</option>
                <option value="Not Applied" ${currentFilters.status === 'Not Applied' ? 'selected' : ''}>Not Applied</option>
                <option value="Applied" ${currentFilters.status === 'Applied' ? 'selected' : ''}>Applied</option>
                <option value="Rejected" ${currentFilters.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                <option value="Selected" ${currentFilters.status === 'Selected' ? 'selected' : ''}>Selected</option>
            </select>
          </div>
          <div class="filter-row">
            <select id="filter-sort" class="filter-input" style="max-width: 300px;">
                <option value="latest" ${currentFilters.sort === 'latest' ? 'selected' : ''}>Latest First</option>
                <option value="match" ${currentFilters.sort === 'match' ? 'selected' : ''}>Best Match</option>
                <option value="salary" ${currentFilters.sort === 'salary' ? 'selected' : ''}>Highest Salary</option>
            </select>
          </div>
        </div>

        <div class="jobs-grid" id="jobs-grid">${skeletonCards(4)}</div>
      </div>
    `,
    afterRender: async (navigate) => {
      // Fetch matched jobs (includes settings) and saved jobs
      const [matchedRes, savedRes] = await Promise.all([
        fetch('/api/jobs/matched'),
        fetch('/api/saved')
      ]);
      
      const { jobs: allMatched, settings } = await matchedRes.json();
      const saved = await savedRes.json();

      const hasSettings = settings && (settings.keywords || settings.locations || settings.work_mode || settings.experience_level || settings.skills);

      // Render preference banner if settings are missing
      if (!hasSettings) {
        const banner = document.getElementById('pref-banner');
        if (banner) {
            banner.style.display = 'flex';
            banner.style.alignItems = 'center';
            banner.style.justifyContent = 'space-between';
            banner.style.padding = 'var(--space-md)';
            banner.style.marginBottom = 'var(--space-lg)';
            banner.style.backgroundColor = '#FEF9E7';
            banner.style.border = '1px solid #FDE68A';
            banner.style.borderRadius = 'var(--border-radius)';
            banner.innerHTML = `
              <div>
                <div style="font-weight:600;margin-bottom:4px;">Set your preferences to activate intelligent matching</div>
                <div style="font-size:14px;color:var(--color-text-muted);">Configure your job preferences to see personalized match scores.</div>
              </div>
              <button class="button button--primary" id="btn-go-pref">Set Preferences</button>
            `;
            document.getElementById('btn-go-pref')?.addEventListener('click', () => navigate('/settings'));
        }
        document.getElementById('match-threshold-container').style.display = 'none';
        document.querySelector('#filter-sort option[value="match"]').style.display = 'none';
      } else {
        document.getElementById('match-threshold-container').style.display = 'flex';
        document.querySelector('#filter-sort option[value="match"]').style.display = 'block';
        document.getElementById('match-threshold-container').querySelector('label').innerHTML = `
            <input type="checkbox" id="chk-show-matches" ${showOnlyMatches ? 'checked' : ''} style="cursor: pointer;">
            Show only jobs above my threshold (${settings.min_match_score || 40}%)
        `;
      }

      // Load locations into location dropdown dynamically
      const uniqueLocations = [...new Set(allMatched.map(j => j.location))].sort();
      const locSelect = document.getElementById('filter-location');
      locSelect.innerHTML = '<option value="">All Locations</option>' + 
        uniqueLocations.map(loc => `<option value="${loc}" ${currentFilters.location === loc ? 'selected' : ''}>${loc}</option>`).join('');

      // Update subtitle with count
      const subtitle = document.getElementById('dashboard-subtitle');
      if (subtitle) {
        subtitle.textContent = `Discover ${allMatched.length} precision-matched opportunities.`;
      }

      function filterAndRenderJobs() {
          let jobs = [...allMatched];

          // Checkbox threshold match
          if (showOnlyMatches && hasSettings) {
              jobs = jobs.filter(j => j.match_score >= (settings.min_match_score || 40));
          }

          // Keyword filter
          if (currentFilters.keyword) {
              const kw = currentFilters.keyword.toLowerCase();
              jobs = jobs.filter(j => j.title.toLowerCase().includes(kw) || j.company.toLowerCase().includes(kw));
          }

          // Dropdowns
          if (currentFilters.location) {
              jobs = jobs.filter(j => j.location === currentFilters.location);
          }
          if (currentFilters.work_mode) {
              jobs = jobs.filter(j => j.work_mode.toLowerCase() === currentFilters.work_mode.toLowerCase());
          }
          if (currentFilters.experience_level) {
              jobs = jobs.filter(j => j.experience_level.toLowerCase() === currentFilters.experience_level.toLowerCase());
          }
          if (currentFilters.source) {
              jobs = jobs.filter(j => j.source.toLowerCase() === currentFilters.source.toLowerCase());
          }
          if (currentFilters.status) {
              jobs = jobs.filter(j => j.status === currentFilters.status);
          }

          // Sorting
          if (currentFilters.sort === 'latest') {
              jobs.sort((a, b) => new Date(b.posted_date) - new Date(a.posted_date));
          } else if (currentFilters.sort === 'match') {
              jobs.sort((a, b) => b.match_score - a.match_score);
          } else if (currentFilters.sort === 'salary') {
              jobs.sort((a, b) => {
                  const getMax = (r) => {
                      const match = r.match(/(\d+)/g);
                      return match ? Math.max(...match.map(Number)) : 0;
                  };
                  return getMax(b.salary_range) - getMax(a.salary_range);
              });
          }

          const grid = document.getElementById('jobs-grid');
          if (!grid) return;

          // Update subtitle with filtered count
          const sub = document.getElementById('dashboard-subtitle');
          if (sub) sub.textContent = `Discover ${jobs.length} precision-matched opportunities.`;

          if (jobs.length === 0) {
              grid.innerHTML = `
                <div class="empty-state" style="min-height:300px; grid-column: 1 / -1;">
                  <div class="empty-state__icon">🔍</div>
                  <h2 class="empty-state__title">No matches found</h2>
                  <p class="empty-state__description">Try clearing some filters or settings to discover jobs.</p>
                  <div class="empty-state__action">
                    <button class="button button--secondary" id="btn-reset-filters">Reset Filters</button>
                  </div>
                </div>`;
              document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
                  resetFilters();
                  navigate('/dashboard');
              });
              return;
          }

          grid.innerHTML = jobs.map(j => jobCardHTML(j)).join('');
          attachSaveHandlers(navigate, '/dashboard');
      }

      // Initial execution
      filterAndRenderJobs();

      // Listeners
      document.getElementById('filter-search')?.addEventListener('keyup', (e) => {
          currentFilters.keyword = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-location')?.addEventListener('change', (e) => {
          currentFilters.location = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-mode')?.addEventListener('change', (e) => {
          currentFilters.work_mode = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-experience')?.addEventListener('change', (e) => {
          currentFilters.experience_level = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-source')?.addEventListener('change', (e) => {
          currentFilters.source = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-status')?.addEventListener('change', (e) => {
          currentFilters.status = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('filter-sort')?.addEventListener('change', (e) => {
          currentFilters.sort = e.target.value;
          filterAndRenderJobs();
      });
      document.getElementById('chk-show-matches')?.addEventListener('change', (e) => {
          showOnlyMatches = e.target.checked;
          filterAndRenderJobs();
      });
    },
  },

  // ─── SAVED ───────────────────────────────
  '/saved': {
    title: 'Saved',
    render: () => `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-header__title">Saved Notifications</h1>
          <p class="page-header__subtitle" id="saved-subtitle">0 jobs saved for later review.</p>
        </div>
        <div class="jobs-grid" id="saved-grid">${skeletonCards(3)}</div>
      </div>
    `,
    afterRender: async (navigate) => {
      const res = await fetch('/api/saved');
      const jobs = await res.json();
      const grid = document.getElementById('saved-grid');
      if (!grid) return;

      // Update subtitle with count
      const subtitle = document.getElementById('saved-subtitle');
      if (subtitle) {
        subtitle.textContent = `${jobs.length} jobs saved for later review.`;
      }

      if (jobs.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="min-height:300px; grid-column: 1 / -1;">
            <div class="empty-state__icon">🔖</div>
            <h2 class="empty-state__title">No saved jobs</h2>
            <p class="empty-state__description">Browse your Dashboard and save interesting opportunities here.</p>
            <div class="empty-state__action">
              <button class="button button--secondary" id="btn-browse">Browse Dashboard</button>
            </div>
          </div>`;
        document.getElementById('btn-browse')?.addEventListener('click', () => navigate('/dashboard'));
        return;
      }

      grid.innerHTML = jobs.map(j => jobCardHTML(j, { showScore: true, showUnsave: true })).join('');
      attachSaveHandlers(navigate, '/saved');
    },
  },

  // ─── DIGEST ──────────────────────────────
  '/digest': {
    title: 'Digest',
    render: () => `
      <div class="page-container">
        <div class="digest-header">
          <div>
            <h1 class="page-header__title">Daily Digest</h1>
            <p class="page-header__subtitle">Your curated top matches, generated fresh each day.</p>
          </div>
          <button class="button button--secondary" id="btn-regen">↻ Regenerate</button>
        </div>
        <div id="digest-meta" class="digest-meta" style="margin-bottom:24px;"></div>
        <div id="digest-view-container"></div>
      </div>
    `,
    afterRender: async (navigate) => {
      const digestContainer = document.getElementById('digest-view-container');
      const meta = document.getElementById('digest-meta');

      async function loadDigest(force = false) {
        if (digestContainer) digestContainer.innerHTML = skeletonCards(4);

        const url = force ? '/api/digest/generate' : '/api/digest';
        const method = force ? 'POST' : 'GET';
        
        try {
            const res = await fetch(url, { method });
            const data = await res.json();

            const settings = data.settings;
            const hasSettings = settings && (settings.keywords || settings.locations || settings.work_mode || settings.experience_level || settings.skills);

            if (!hasSettings) {
                if (meta) meta.innerHTML = '';
                if (digestContainer) {
                    digestContainer.innerHTML = `
                      <div class="empty-state" style="min-height:300px;">
                        <div class="empty-state__icon">⚙️</div>
                        <h2 class="empty-state__title">Set preferences to generate a digest</h2>
                        <p class="empty-state__description">Configure your job preferences first to receive daily matched opportunities.</p>
                        <div class="empty-state__action">
                          <button class="button button--primary" id="btn-settings">Configure Preferences</button>
                        </div>
                      </div>`;
                    document.getElementById('btn-settings')?.addEventListener('click', () => navigate('/settings'));
                }
                return;
            }

            const d = new Date(data.date);
            if (meta) {
                meta.innerHTML = `Digest for <span class="digest-date">${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span> · ${data.jobs.length} top matches · Generated ${new Date(data.generated_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
            }

            if (!digestContainer) return;
            if (data.jobs.length === 0) {
                digestContainer.innerHTML = `
                  <div class="empty-state" style="min-height:300px;">
                    <div class="empty-state__icon">🔍</div>
                    <h2 class="empty-state__title">No matching roles today</h2>
                    <p class="empty-state__description">Check again tomorrow or adjust your preferences to see more opportunities.</p>
                    <div class="empty-state__action">
                        <button class="button button--secondary" id="btn-adjust-prefs">Adjust Preferences</button>
                    </div>
                  </div>`;
                document.getElementById('btn-adjust-prefs')?.addEventListener('click', () => navigate('/settings'));
                return;
            }

            // Render Digest Card
            digestContainer.innerHTML = `
              <div style="background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--border-radius); padding: var(--space-xl); max-width: 800px; margin: 0 auto;">
                  <div style="text-align: center; padding-bottom: var(--space-lg); border-bottom: 2px solid var(--color-border); margin-bottom: var(--space-lg);">
                      <h2 style="font-family: var(--font-serif); font-size: 32px; font-weight: 600; margin-bottom: var(--space-xs);">Top 10 Jobs For You</h2>
                      <p style="font-size: 18px; color: var(--color-text-muted);">9AM Digest — ${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>

                  <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
                      ${data.jobs.map((job, index) => `
                          <div style="padding: var(--space-md); border: 1px solid var(--color-border); border-radius: var(--border-radius); background-color: var(--color-background);">
                              <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--space-sm);">
                                  <div style="flex: 1;">
                                      <div style="font-size: 14px; color: var(--color-text-muted); margin-bottom: 4px;">#${index + 1}</div>
                                      <h3 style="font-family: var(--font-serif); font-size: 20px; font-weight: 600; margin-bottom: var(--space-xs);">${job.title}</h3>
                                      <p style="font-size: 15px; font-weight: 500; color: var(--color-text-muted); margin-bottom: var(--space-xs);">
                                          <a href="${job.apply_url}" style="color: var(--color-text-muted); text-decoration: none;" class="digest-card__company-link">${job.company}</a>
                                      </p>
                                  </div>
                                  <span class="badge ${job.match_score >= 60 ? 'badge--success-strong' : 'badge--warning'}" style="font-size: 14px; padding: 6px 12px;">Match: ${job.match_score}%</span>
                              </div>
                              <div style="display: flex; flex-wrap: wrap; gap: var(--space-sm); margin-bottom: var(--space-sm); font-size: 14px; color: var(--color-text-muted);">
                                  <span>📍 ${job.location}</span>
                                  <span>💼 ${job.work_mode}</span>
                                  <span>⏱️ ${expLabel(job.experience_level)}</span>
                                  <span style="color: var(--color-accent); font-weight: 600;">💰 ${job.salary_range}</span>
                              </div>
                              <div style="display: flex; gap: var(--space-xs); margin-top: var(--space-sm);">
                                  <button class="button button--secondary button--small js-view-details" data-job-id="${job.id}">View Details</button>
                                  <button class="button button--small ${job.is_saved ? 'button--saved js-unsave' : 'button--secondary js-save'}" data-job-id="${job.id}">
                                      ${job.is_saved ? '✓ Saved' : 'Save'}
                                  </button>
                                  <button class="button button--primary button--small" onclick="window.location.href = '${job.apply_url}'">Apply Now</button>
                              </div>
                          </div>
                      `).join('')}
                  </div>

                  <div style="text-align: center; padding-top: var(--space-lg); border-top: 2px solid var(--color-border); margin-top: var(--space-lg);">
                      <p style="font-size: 14px; color: var(--color-text-muted); margin-bottom: var(--space-md);">This digest was generated based on your preferences.</p>
                      <div style="display: flex; gap: var(--space-sm); justify-content: center; flex-wrap: wrap;">
                          <button class="button button--secondary" id="btn-copy-digest">📋 Copy Digest to Clipboard</button>
                          <button class="button button--secondary" id="btn-email-draft">✉️ Create Email Draft</button>
                      </div>
                      <p style="font-size: 12px; color: #9CA3AF; margin-top: var(--space-md);">Demo Mode: Daily 9AM trigger simulated manually.</p>
                  </div>
              </div>

              <!-- Recent Status Updates -->
              <div id="status-history-container" style="margin-top: var(--space-lg);"></div>
            `;

            // Attach details and save handlers for digest jobs
            attachSaveHandlers(navigate, '/digest');

            // Wire clipboard & email click handlers
            document.getElementById('btn-copy-digest')?.addEventListener('click', () => {
                const text = `Daily Job Digest — ${new Date(data.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}\n` +
                    `Generated at ${new Date(data.generated_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}\n` +
                    `------------------------------------------\n` +
                    data.jobs.map((j, i) => `${i+1}. ${j.title} at ${j.company} (${j.location}) | Match: ${j.match_score}%\nApply: ${j.apply_url}`).join('\n\n') +
                    `\n------------------------------------------`;
                navigator.clipboard.writeText(text).then(() => showToast('Digest copied to clipboard!', 'success'));
            });

            document.getElementById('btn-email-draft')?.addEventListener('click', () => {
                const subject = encodeURIComponent(`Daily Job Digest — ${new Date(data.date).toLocaleDateString()}`);
                const body = encodeURIComponent(
                    `Here is your daily job digest:\n\n` +
                    data.jobs.map((j, i) => `${i+1}. ${j.title} at ${j.company}\nMatch Score: ${j.match_score}%\nLocation: ${j.location} | Work Mode: ${j.work_mode}\nSalary: ${j.salary_range || 'N/A'}\nApply: ${j.apply_url}`).join('\n\n')
                );
                window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
            });

            // Load and render status history
            loadStatusHistory();

        } catch (err) {
            showToast('Failed to load digest', 'error');
        }
      }

      async function loadStatusHistory() {
          const histContainer = document.getElementById('status-history-container');
          if (!histContainer) return;

          const res = await fetch('/api/jobs/status-history');
          const logs = await res.json();

          if (logs.length === 0) {
              histContainer.innerHTML = '';
              return;
          }

          histContainer.innerHTML = `
              <div style="background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--border-radius); padding: var(--space-lg); max-width: 800px; margin: var(--space-lg) auto 0;">
                  <h3 style="font-family: var(--font-serif); font-size: 24px; font-weight: 600; margin-bottom: var(--space-md); text-align: center;">Recent Status Updates</h3>
                  <div style="display: flex; flex-direction: column; gap: var(--space-sm);">
                      ${logs.map(entry => `
                          <div style="padding: var(--space-sm); border: 1px solid var(--color-border); border-radius: var(--border-radius); background-color: var(--color-background); display: flex; justify-content: space-between; align-items: center;">
                              <div style="flex: 1;">
                                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 2px;">${entry.job_title}</div>
                                  <div style="font-size: 13px; color: var(--color-text-muted);">${entry.company}</div>
                              </div>
                              <div style="text-align: right;">
                                  <span class="badge ${getStatusBadgeClass(entry.status)}" style="display: inline-block; margin-bottom: 4px;">${entry.status}</span>
                                  <div style="font-size: 12px; color: var(--color-text-muted);">${entry.dateFormatted}</div>
                              </div>
                          </div>
                      `).join('')}
                  </div>
              </div>
          `;
      }

      await loadDigest();

      document.getElementById('btn-regen')?.addEventListener('click', async () => {
        showToast('Regenerating digest…');
        await loadDigest(true);
        showToast('Digest refreshed!', 'success');
      });
    },
  },

  // ─── SETTINGS ────────────────────────────
  '/settings': {
    title: 'Settings',
    render: () => `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-header__title">Settings</h1>
          <p class="page-header__subtitle">Configure your job discovery preferences.</p>
        </div>
        <div class="settings-form" id="settings-form-wrapper">
          <div style="display:flex;flex-direction:column;gap:12px;">${skeletonCards(1)}</div>
        </div>
      </div>
    `,
    afterRender: async (navigate) => {
      const [settingsRes, jobsRes] = await Promise.all([
         fetch('/api/settings'),
         fetch('/api/jobs')
      ]);
      const settings = await settingsRes.json();
      const allJobs = await jobsRes.json();

      const uniqueLocations = [...new Set(allJobs.map(j => j.location))].sort();

      const savedLocations = settings.locations ? settings.locations.split(',').map(l => l.trim()) : [];
      const savedModes = settings.work_mode ? settings.work_mode.split(',').map(m => m.trim()) : [];

      document.getElementById('settings-form-wrapper').innerHTML = `
        <div class="form-group">
          <label class="form-label" for="role-keywords">Role Keywords</label>
          <textarea id="role-keywords" class="form-input form-textarea" placeholder="e.g., Graduate Engineer Trainee, Java Developer, Frontend Developer">${settings.keywords || ''}</textarea>
          <p class="form-hint">Enter job titles or keywords you're interested in, separated by commas.</p>
        </div>

        <div class="form-group">
          <label class="form-label">Preferred Locations</label>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-xs); max-height: 200px; overflow-y: auto; padding: var(--space-sm); border: 1px solid var(--color-border); border-radius: var(--border-radius); background-color: var(--color-background);">
              ${uniqueLocations.map(location => `
                  <label style="display: flex; align-items: center; gap: var(--space-xs); cursor: pointer; font-size: 14px;">
                      <input type="checkbox" name="pref-locations" value="${location}" 
                          ${savedLocations.includes(location) ? 'checked' : ''} 
                          style="cursor: pointer;">
                      ${location}
                  </label>
              `).join('')}
          </div>
          <p class="form-hint">Select one or more preferred locations.</p>
        </div>

        <div class="form-group">
          <label class="form-label">Work Mode</label>
          <div style="display: flex; gap: var(--space-md); padding: var(--space-sm);">
              <label style="display: flex; align-items: center; gap: var(--space-xs); cursor: pointer;">
                  <input type="checkbox" name="pref-mode" value="Remote" 
                      ${savedModes.includes('Remote') ? 'checked' : ''} 
                      style="cursor: pointer;">
                  Remote
              </label>
              <label style="display: flex; align-items: center; gap: var(--space-xs); cursor: pointer;">
                  <input type="checkbox" name="pref-mode" value="Hybrid" 
                      ${savedModes.includes('Hybrid') ? 'checked' : ''} 
                      style="cursor: pointer;">
                  Hybrid
              </label>
              <label style="display: flex; align-items: center; gap: var(--space-xs); cursor: pointer;">
                  <input type="checkbox" name="pref-mode" value="Onsite" 
                      ${savedModes.includes('Onsite') ? 'checked' : ''} 
                      style="cursor: pointer;">
                  Onsite
              </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="experience-level">Experience Level</label>
          <select id="experience-level" class="form-select">
            <option value="" ${!settings.experience_level ? 'selected' : ''}>Any level</option>
            <option value="Fresher" ${settings.experience_level === 'Fresher' ? 'selected' : ''}>Fresher</option>
            <option value="0-1" ${settings.experience_level === '0-1' ? 'selected' : ''}>0-1 years</option>
            <option value="1-3" ${settings.experience_level === '1-3' ? 'selected' : ''}>1-3 years</option>
            <option value="3-5" ${settings.experience_level === '3-5' ? 'selected' : ''}>3-5 years</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="skills-input">Skills</label>
          <textarea id="skills-input" class="form-input form-textarea" placeholder="e.g., Java, React, Go, Haskell, Python, DevOps">${settings.skills || ''}</textarea>
          <p class="form-hint">Enter skills you possess or want to work with, separated by commas.</p>
        </div>

        <div class="form-group">
          <label class="form-label" for="min-match-score">Minimum Match Score Threshold</label>
          <div style="display: flex; align-items: center; gap: var(--space-md);">
              <input type="range" id="min-match-score" min="0" max="100" value="${settings.min_match_score || 40}" 
                  style="flex: 1;">
              <span id="score-display" style="font-weight: 600; font-size: 18px; min-width: 50px;">${settings.min_match_score || 40}%</span>
          </div>
          <p class="form-hint">Only show jobs with a match score above this threshold (default: 40%).</p>
        </div>

        <div class="form-actions">
          <button class="button button--primary" id="btn-save">Save Preferences</button>
          <button class="button button--secondary" id="btn-go-dashboard">Cancel</button>
        </div>
      `;

      // Live match score display update
      const slider = document.getElementById('min-match-score');
      const display = document.getElementById('score-display');
      slider?.addEventListener('input', (e) => {
          if (display) display.textContent = `${e.target.value}%`;
      });

      document.getElementById('btn-save').addEventListener('click', async () => {
        const btn = document.getElementById('btn-save');
        btn.disabled = true;
        btn.textContent = 'Saving…';

        const selectedLocs = Array.from(document.querySelectorAll('input[name="pref-locations"]:checked')).map(cb => cb.value).join(',');
        const selectedModes = Array.from(document.querySelectorAll('input[name="pref-mode"]:checked')).map(cb => cb.value).join(',');

        const payload = {
          keywords: document.getElementById('role-keywords').value,
          locations: selectedLocs,
          work_mode: selectedModes,
          experience_level: document.getElementById('experience-level').value,
          skills: document.getElementById('skills-input').value,
          min_match_score: document.getElementById('min-match-score').value
        };

        try {
          await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          showToast('Preferences saved!', 'success');
          navigate('/dashboard');
        } catch {
          showToast('Failed to save preferences', 'error');
          btn.disabled = false;
          btn.textContent = 'Save Preferences';
        }
      });

      document.getElementById('btn-go-dashboard')?.addEventListener('click', () => navigate('/dashboard'));
    },
  },

  // ─── PROOF ───────────────────────────────
  '/proof': {
    title: 'Proof',
    render: () => `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-header__title">Proof of Completion</h1>
          <p class="page-header__subtitle">Real-time status of every build milestone.</p>
        </div>
        <div class="proof-checklist" id="proof-list">
          ${skeletonCards(4)}
        </div>
        <div style="margin-top: var(--space-lg); text-align: center;">
            <button class="button button--primary" id="btn-go-testing">Proceed to Testing →</button>
        </div>
      </div>
    `,
    afterRender: async (navigate) => {
      const [settingsRes, jobsRes, savedRes, digestRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/jobs/matched'),
        fetch('/api/saved'),
        fetch('/api/digest'),
      ]);
      const settings = await settingsRes.json();
      const { jobs: matched } = await jobsRes.json();
      const saved = await savedRes.json();
      const digest = await digestRes.json();

      const hasSettings = settings && (settings.keywords || settings.locations || settings.work_mode || settings.experience_level || settings.skills);
      const hasJobs = matched.length > 0;
      const hasSaved = saved.length > 0;
      const hasDigest = digest.jobs?.length > 0;

      function proofItem(done, label, desc) {
        return `
          <div class="proof-item ${done ? 'proof-item--done' : ''}">
            <div class="proof-item__checkbox">${done ? '✓' : ''}</div>
            <div class="proof-item__content">
              <div class="proof-item__label">${label}</div>
              <div class="proof-item__description">${desc}</div>
            </div>
          </div>`;
      }

      document.getElementById('proof-list').innerHTML = [
        proofItem(true, 'App Skeleton Built', 'Navigation, landing page, and settings form — all functional.'),
        proofItem(hasSettings, 'Preferences Configured', hasSettings
          ? `Keywords: "${settings.keywords}" | Location: "${settings.locations || 'any'}" | Mode: ${settings.work_mode}`
          : 'Go to Settings and save your job preferences.'),
        proofItem(hasJobs, 'Matching Logic Working', hasJobs
          ? `${matched.length} jobs matched to your profile, ranked by score.`
          : 'Set preferences to see matched jobs on the Dashboard.'),
        proofItem(hasSaved, 'Job Saving Working', hasSaved
          ? `${saved.length} job${saved.length !== 1 ? 's' : ''} saved to your bookmarks.`
          : 'Use the "+ Save" button on any job card.'),
        proofItem(hasDigest, 'Daily Digest Generated', hasDigest
          ? `Today's digest contains ${digest.jobs.length} curated matches.`
          : 'Digest will appear once preferences are set.'),
      ].join('');

      document.getElementById('btn-go-testing')?.addEventListener('click', () => navigate('/jt/07-test'));
    },
  },

  // ─── TEST CHECKLIST ──────────────────────
  '/jt/07-test': {
    title: 'Test Checklist',
    render: () => `
        <div class="page-container">
            <div class="page-header">
                <h1 class="page-header__title">Test Checklist</h1>
                <p class="page-header__subtitle">Verify all features before shipping.</p>
            </div>

            <!-- Test Progress Summary -->
            <div class="test-progress" id="test-progress-summary">
                <div class="test-progress__score skeleton" style="width:120px;height:48px;margin:0 auto var(--space-sm);"></div>
                <div class="test-progress__label">Tests Passed</div>
            </div>

            <!-- Test Items -->
            <div class="test-checklist" id="test-items-list">
                ${skeletonCards(4)}
            </div>

            <!-- Navigation -->
            <div style="margin-top: var(--space-xl); padding-top: var(--space-lg); border-top: 1px solid var(--color-border); display: flex; justify-content: space-between; align-items: center;">
                <button class="button button--secondary" id="btn-back-proof">← Back to Proof</button>
                <button class="button button--secondary ship-locked" id="btn-proceed-ship">🔒 Ship Locked</button>
            </div>
        </div>
    `,
    afterRender: async (navigate) => {
        async function loadChecklist() {
            const res = await fetch('/api/test-checklist');
            const checklist = await res.json();

            const total = testItems.length;
            const checkedCount = Object.values(checklist).filter(Boolean).length;
            const allPassed = checkedCount === total;

            const progressSummary = document.getElementById('test-progress-summary');
            if (progressSummary) {
                progressSummary.innerHTML = `
                    <div class="test-progress__score ${allPassed ? 'test-progress__score--complete' : 'test-progress__score--incomplete'}">
                        ${checkedCount} / ${total}
                    </div>
                    <div class="test-progress__label">Tests Passed</div>
                    ${!allPassed ? `
                        <div class="test-progress__warning">
                            ⚠️ Resolve all issues before shipping
                        </div>
                    ` : `
                        <div style="color: #1a6b3c; font-weight: 600; font-size: 16px;">
                            ✓ All tests passed! Ready to ship.
                        </div>
                    `}
                    <div style="margin-top: var(--space-md);">
                        <button class="button button--secondary button--small" id="btn-reset-tests">Reset Test Status</button>
                    </div>
                `;
            }

            const listContainer = document.getElementById('test-items-list');
            if (listContainer) {
                listContainer.innerHTML = testItems.map(item => {
                    const isChecked = !!checklist[item.id];
                    return `
                        <div class="test-item">
                            <div class="test-item__checkbox-wrapper js-toggle-test" data-test-id="${item.id}" data-checked="${isChecked}">
                                <div class="test-item__checkbox ${isChecked ? 'test-item__checkbox--checked' : ''}"></div>
                            </div>
                            <div class="test-item__content">
                                <div class="test-item__label js-label-toggle-test" data-test-id="${item.id}" data-checked="${isChecked}">${item.label}</div>
                                <div class="test-item__how-to">
                                    <strong>How to test:</strong> ${item.howToTest}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            // Wire proceed button
            const proceedBtn = document.getElementById('btn-proceed-ship');
            if (proceedBtn) {
                if (allPassed) {
                    proceedBtn.className = 'button button--primary';
                    proceedBtn.textContent = 'Proceed to Ship →';
                    proceedBtn.disabled = false;
                } else {
                    proceedBtn.className = 'button button--secondary ship-locked';
                    proceedBtn.textContent = '🔒 Ship Locked';
                    proceedBtn.disabled = true;
                }
            }

            // Re-attach listeners
            document.querySelectorAll('.js-toggle-test, .js-label-toggle-test').forEach((el) => {
                el.addEventListener('click', async (e) => {
                    const testId = el.dataset.testId;
                    const wasChecked = el.dataset.checked === 'true';
                    try {
                        await fetch(`/api/test-checklist/${testId}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ checked: !wasChecked })
                        });
                        loadChecklist();
                    } catch {
                        showToast('Failed to toggle test state', 'error');
                    }
                });
            });

            document.getElementById('btn-reset-tests')?.addEventListener('click', async () => {
                showToast('Resetting tests...');
                try {
                    await fetch('/api/test-checklist/reset', { method: 'POST' });
                    loadChecklist();
                } catch {
                    showToast('Failed to reset tests', 'error');
                }
            });
        }

        await loadChecklist();

        document.getElementById('btn-back-proof')?.addEventListener('click', () => navigate('/proof'));
        document.getElementById('btn-proceed-ship')?.addEventListener('click', () => navigate('/jt/08-ship'));
    }
  },

  // ─── SHIP ────────────────────────────────
  '/jt/08-ship': {
    title: 'Ship',
    render: () => `
        <div class="page-container" id="ship-view-container">
            ${skeletonCards(2)}
        </div>
    `,
    afterRender: async (navigate) => {
        const container = document.getElementById('ship-view-container');
        if (!container) return;

        const res = await fetch('/api/test-checklist');
        const checklist = await res.json();
        const total = testItems.length;
        const checkedCount = Object.values(checklist).filter(Boolean).length;
        const allPassed = checkedCount === total;

        if (!allPassed) {
            container.innerHTML = `
                <div class="page-header">
                    <h1 class="page-header__title">Ship Application</h1>
                    <p class="page-header__subtitle">Deploy your Job Notification Tracker.</p>
                </div>
                <div class="ship-locked-banner">
                    <div class="ship-locked-banner__icon">🔒</div>
                    <h2 class="ship-locked-banner__title">Ship Locked</h2>
                    <p class="ship-locked-banner__message">Complete all ${total} tests in the Test Checklist before shipping (${checkedCount} passed).</p>
                    <div style="margin-top: var(--space-md);">
                        <button class="button button--secondary" id="btn-go-checklist">Go to Test Checklist</button>
                    </div>
                </div>
            `;
            document.getElementById('btn-go-checklist')?.addEventListener('click', () => navigate('/jt/07-test'));
            return;
        }

        container.innerHTML = `
            <div class="page-header">
                <h1 class="page-header__title">Ship Application</h1>
                <p class="page-header__subtitle">Your Job Notification Tracker is ready to deploy.</p>
            </div>
            
            <div style="background-color: #D1FAE5; border: 2px solid #6EE7B7; border-radius: var(--border-radius); padding: var(--space-xl); text-align: center; margin-bottom: var(--space-lg);">
                <div style="font-size: 64px; margin-bottom: var(--space-md);">🚀</div>
                <h2 style="font-family: var(--font-serif); font-size: 32px; font-weight: 600; color: #065F46; margin-bottom: var(--space-sm);">Ready to Ship!</h2>
                <p style="font-size: 17px; color: #065F46; margin-bottom: var(--space-lg);">All tests passed. Your application is production-ready.</p>
                <div style="display: flex; gap: var(--space-sm); justify-content: center; flex-wrap: wrap;">
                    <button class="button button--success" id="btn-go-proof-submit">Complete Proof & Submit →</button>
                    <button class="button button--secondary" id="btn-back-tests">← Back to Tests</button>
                </div>
            </div>

            <div style="background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--border-radius); padding: var(--space-lg);">
                <h3 style="font-family: var(--font-serif); font-size: 24px; font-weight: 600; margin-bottom: var(--space-md);">Deployment Checklist</h3>
                <div style="display: grid; gap: var(--space-sm);">
                    <div style="display: flex; align-items: center; gap: var(--space-sm);">
                        <span style="color: #1a6b3c; font-size: 20px;">✓</span>
                        <span>All features tested and verified</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--space-sm);">
                        <span style="color: #1a6b3c; font-size: 20px;">✓</span>
                        <span>Data persistence confirmed</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--space-sm);">
                        <span style="color: #1a6b3c; font-size: 20px;">✓</span>
                        <span>No console errors detected</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--space-sm);">
                        <span style="color: #1a6b3c; font-size: 20px;">✓</span>
                        <span>Premium design maintained</span>
                    </div>
                </div>
            </div>

            <div style="margin-top: var(--space-lg); padding: var(--space-lg); background-color: var(--color-background); border-radius: var(--border-radius);">
                <h3 style="font-family: var(--font-serif); font-size: 20px; font-weight: 600; margin-bottom: var(--space-md);">Features Shipped</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: var(--space-sm); font-size: 14px;">
                    <div>✓ 60 realistic job listings</div>
                    <div>✓ Intelligent match scoring</div>
                    <div>✓ Preference-based filtering</div>
                    <div>✓ Daily digest generation</div>
                    <div>✓ Job status tracking</div>
                    <div>✓ Save for later</div>
                    <div>✓ Status history logs</div>
                    <div>✓ Multi-filter search queries</div>
                    <div>✓ Persistent sqlite database</div>
                    <div>✓ Premium UI/UX styling</div>
                </div>
            </div>
        `;

        document.getElementById('btn-go-proof-submit')?.addEventListener('click', () => navigate('/jt/proof'));
        document.getElementById('btn-back-tests')?.addEventListener('click', () => navigate('/jt/07-test'));
    }
  },

  // ─── FINAL SUBMISSION ────────────────────
  '/jt/proof': {
    title: 'Final Proof & Submission',
    render: () => `
        <div class="page-container" id="final-proof-container">
            ${skeletonCards(4)}
        </div>
    `,
    afterRender: async (navigate) => {
        const container = document.getElementById('final-proof-container');
        if (!container) return;

        const [checklistRes, submissionRes, settingsRes, matchedRes, savedRes, digestRes] = await Promise.all([
            fetch('/api/test-checklist'),
            fetch('/api/project-submission'),
            fetch('/api/settings'),
            fetch('/api/jobs/matched'),
            fetch('/api/saved'),
            fetch('/api/digest'),
        ]);

        const checklist = await checklistRes.json();
        const submission = await submissionRes.json();
        const settings = await settingsRes.json();
        const { jobs: matched } = await matchedRes.json();
        const saved = await savedRes.json();
        const digest = await digestRes.json();

        const totalTests = testItems.length;
        const passedTestsCount = Object.values(checklist).filter(Boolean).length;
        const allTestsPassed = passedTestsCount === totalTests;

        const hasSettings = settings && (settings.keywords || settings.locations || settings.work_mode || settings.experience_level || settings.skills);
        const hasJobs = matched.length > 0;
        const hasSaved = saved.length > 0;
        const hasDigest = digest.jobs?.length > 0;

        const projectStatus = (isValidUrl(submission.lovableLink) && isValidUrl(submission.githubLink) && isValidUrl(submission.deployedUrl) && allTestsPassed) 
            ? 'Shipped' 
            : (isValidUrl(submission.lovableLink) || isValidUrl(submission.githubLink) || isValidUrl(submission.deployedUrl) || passedTestsCount > 0)
                ? 'In Progress'
                : 'Not Started';

        container.innerHTML = `
            <div class="page-header">
                <h1 class="page-header__title">Final Proof & Submission</h1>
                <p class="page-header__subtitle">Project 1 — Job Notification Tracker</p>
            </div>

            <!-- Project Status -->
            <div style="text-align: center; margin-bottom: var(--space-lg);">
                <div style="font-size: 14px; color: var(--color-text-muted); margin-bottom: var(--space-xs);">Project Status</div>
                <span class="project-status-badge project-status-badge--${projectStatus.toLowerCase().replace(' ', '-')}">${projectStatus}</span>
            </div>

            <!-- Step Completion Summary -->
            <div class="steps-summary">
                <h2 class="steps-summary__title">A) Step Completion Summary</h2>
                <div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--completed">✓</div>
                        <div class="step-item__label">App Skeleton Built</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--completed">✓</div>
                        <div class="step-item__label">Dataset Loaded (60 Jobs)</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--${hasSettings ? 'completed' : 'pending'}">
                            ${hasSettings ? '✓' : '○'}
                        </div>
                        <div class="step-item__label">Preferences Logic</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--${hasJobs ? 'completed' : 'pending'}">
                            ${hasJobs ? '✓' : '○'}
                        </div>
                        <div class="step-item__label">Match Score Engine</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--completed">✓</div>
                        <div class="step-item__label">Advanced Filters</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--${hasDigest ? 'completed' : 'pending'}">
                            ${hasDigest ? '✓' : '○'}
                        </div>
                        <div class="step-item__label">Daily Digest</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--${hasSaved ? 'completed' : 'pending'}">
                            ${hasSaved ? '✓' : '○'}
                        </div>
                        <div class="step-item__label">Status Tracking</div>
                    </div>
                    <div class="step-item">
                        <div class="step-item__icon step-item__icon--${allTestsPassed ? 'completed' : 'pending'}">
                            ${allTestsPassed ? '✓' : '○'}
                        </div>
                        <div class="step-item__label">Test Checklist</div>
                    </div>
                </div>
            </div>

            <!-- Test Checklist Status -->
            <div style="background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--border-radius); padding: var(--space-md); margin-bottom: var(--space-lg); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <div style="font-weight: 600; margin-bottom: 4px;">Test Checklist Status</div>
                    <div style="font-size: 14px; color: var(--color-text-muted);">${passedTestsCount} / ${totalTests} tests passed</div>
                </div>
                ${allTestsPassed ? `
                    <span class="badge badge--success-strong">✓ All Tests Passed</span>
                ` : `
                    <button class="button button--secondary button--small" id="btn-go-tests-checklist">Complete Tests</button>
                `}
            </div>

            <!-- Artifact Collection -->
            <div class="submission-form">
                <h2 class="submission-form__title">B) Artifact Collection</h2>
                
                <div class="submission-input-group">
                    <label class="submission-input-group__label">
                        Lovable Project Link <span class="submission-input-group__required">*</span>
                    </label>
                    <input 
                        type="url" 
                        id="input-lovable"
                        class="submission-input ${submission.lovableLink ? (isValidUrl(submission.lovableLink) ? 'submission-input--valid' : 'submission-input--invalid') : ''}" 
                        placeholder="https://lovable.dev/projects/..."
                        value="${submission.lovableLink}"
                    >
                    <div class="submission-validation" id="val-lovable" style="display:none;"></div>
                </div>

                <div class="submission-input-group">
                    <label class="submission-input-group__label">
                        GitHub Repository Link <span class="submission-input-group__required">*</span>
                    </label>
                    <input 
                        type="url" 
                        id="input-github"
                        class="submission-input ${submission.githubLink ? (isValidUrl(submission.githubLink) ? 'submission-input--valid' : 'submission-input--invalid') : ''}" 
                        placeholder="https://github.com/username/repo"
                        value="${submission.githubLink}"
                    >
                    <div class="submission-validation" id="val-github" style="display:none;"></div>
                </div>

                <div class="submission-input-group">
                    <label class="submission-input-group__label">
                        Deployed URL (Vercel or equivalent) <span class="submission-input-group__required">*</span>
                    </label>
                    <input 
                        type="url" 
                        id="input-deployed"
                        class="submission-input ${submission.deployedUrl ? (isValidUrl(submission.deployedUrl) ? 'submission-input--valid' : 'submission-input--invalid') : ''}" 
                        placeholder="https://your-app.vercel.app"
                        value="${submission.deployedUrl}"
                    >
                    <div class="submission-validation" id="val-deployed" style="display:none;"></div>
                </div>

                <div style="margin-top: var(--space-lg); padding-top: var(--space-md); border-top: 1px solid var(--color-border);">
                    <button class="button button--primary" id="btn-copy-submission">📋 Copy Final Submission</button>
                </div>
            </div>

            <!-- Shipped Confirmation -->
            <div id="shipment-status-banner"></div>
        `;

        // Update shipping confirmation banner
        const banner = document.getElementById('shipment-status-banner');
        if (banner) {
            if (projectStatus === 'Shipped') {
                banner.className = 'shipped-confirmation';
                banner.innerHTML = `
                    <div class="shipped-confirmation__title">Project 1 Shipped Successfully</div>
                    <div class="shipped-confirmation__message">All requirements met. Submission ready for review.</div>
                `;
            } else {
                banner.className = '';
                banner.style.backgroundColor = '#FEF9E7';
                banner.style.border = '1px solid #FDE68A';
                banner.style.borderRadius = 'var(--border-radius)';
                banner.style.padding = 'var(--space-md)';
                banner.style.textAlign = 'center';
                
                const errors = [];
                if (!allTestsPassed) errors.push('complete all checklist items');
                if (!isValidUrl(submission.lovableLink)) errors.push('provide valid Lovable link');
                if (!isValidUrl(submission.githubLink)) errors.push('provide valid GitHub repo link');
                if (!isValidUrl(submission.deployedUrl)) errors.push('provide valid deployed URL');

                banner.innerHTML = `<div style="font-size: 14px; color: #92400E;">⚠️ Please ${errors.join(', ')} to finish shipping.</div>`;
            }
        }

        // Action listeners
        document.getElementById('btn-go-tests-checklist')?.addEventListener('click', () => navigate('/jt/07-test'));

        async function saveSubmissionField(field, val) {
            const currentSub = {
                lovableLink: document.getElementById('input-lovable').value,
                githubLink: document.getElementById('input-github').value,
                deployedUrl: document.getElementById('input-deployed').value
            };
            currentSub[field] = val;

            await fetch('/api/project-submission', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentSub)
            });
        }

        // Live inputs validation and saving
        ['lovable', 'github', 'deployed'].forEach(key => {
            const input = document.getElementById(`input-${key}`);
            const valDiv = document.getElementById(`val-${key}`);
            const fieldName = key + 'Link';

            input?.addEventListener('input', async (e) => {
                const val = e.target.value;
                const isValid = isValidUrl(val);

                if (val) {
                    valDiv.style.display = 'block';
                    if (isValid) {
                        input.className = 'submission-input submission-input--valid';
                        valDiv.className = 'submission-validation submission-validation--valid';
                        valDiv.textContent = '✓ Valid URL format';
                    } else {
                        input.className = 'submission-input submission-input--invalid';
                        valDiv.className = 'submission-validation submission-validation--invalid';
                        valDiv.textContent = '⚠ Invalid URL - must start with http:// or https://';
                    }
                } else {
                    valDiv.style.display = 'none';
                    input.className = 'submission-input';
                }

                await saveSubmissionField(key === 'deployed' ? 'deployedUrl' : fieldName, val);
                
                // Refresh project status and banner without full page reload
                const currentLov = document.getElementById('input-lovable').value;
                const currentGit = document.getElementById('input-github').value;
                const currentDep = document.getElementById('input-deployed').value;
                const isLovVal = isValidUrl(currentLov);
                const isGitVal = isValidUrl(currentGit);
                const isDepVal = isValidUrl(currentDep);

                const finalStatus = (isLovVal && isGitVal && isDepVal && allTestsPassed) ? 'Shipped' : 'In Progress';
                const statusBadge = document.querySelector('.project-status-badge');
                if (statusBadge) {
                    statusBadge.className = `project-status-badge project-status-badge--${finalStatus.toLowerCase().replace(' ', '-')}`;
                    statusBadge.textContent = finalStatus;
                }

                const bannerDiv = document.getElementById('shipment-status-banner');
                if (bannerDiv) {
                    if (finalStatus === 'Shipped') {
                        bannerDiv.className = 'shipped-confirmation';
                        bannerDiv.style.backgroundColor = '';
                        bannerDiv.style.border = '';
                        bannerDiv.style.borderRadius = '';
                        bannerDiv.style.padding = '';
                        bannerDiv.style.textAlign = '';
                        bannerDiv.innerHTML = `
                            <div class="shipped-confirmation__title">Project 1 Shipped Successfully</div>
                            <div class="shipped-confirmation__message">All requirements met. Submission ready for review.</div>
                        `;
                    } else {
                        bannerDiv.className = '';
                        bannerDiv.style.backgroundColor = '#FEF9E7';
                        bannerDiv.style.border = '1px solid #FDE68A';
                        bannerDiv.style.borderRadius = 'var(--border-radius)';
                        bannerDiv.style.padding = 'var(--space-md)';
                        bannerDiv.style.textAlign = 'center';
                        
                        const errors = [];
                        if (!allTestsPassed) errors.push('complete all checklist items');
                        if (!isLovVal) errors.push('provide valid Lovable link');
                        if (!isGitVal) errors.push('provide valid GitHub repo link');
                        if (!isDepVal) errors.push('provide valid deployed URL');

                        bannerDiv.innerHTML = `<div style="font-size: 14px; color: #92400E;">⚠️ Please ${errors.join(', ')} to finish shipping.</div>`;
                    }
                }
            });
        });

        // Copy final submission details
        document.getElementById('btn-copy-submission')?.addEventListener('click', () => {
            const lovableVal = document.getElementById('input-lovable').value;
            const githubVal = document.getElementById('input-github').value;
            const deployedVal = document.getElementById('input-deployed').value;

            const text = `Job Notification Tracker — Final Submission\n` +
                `------------------------------------------\n` +
                `Lovable Project:\n${lovableVal || '[Not provided]'}\n\n` +
                `GitHub Repository:\n${githubVal || '[Not provided]'}\n\n` +
                `Live Deployment:\n${deployedVal || '[Not provided]'}\n\n` +
                `Core Features:\n` +
                `- Intelligent match scoring\n` +
                `- Daily digest simulation\n` +
                `- Application status tracking\n` +
                `- Test checklist verified: ${passedTestsCount}/${totalTests}\n` +
                `------------------------------------------`;

            navigator.clipboard.writeText(text).then(() => {
                showToast('Final submission copied to clipboard!', 'success');
            });
        });
    }
  }
};
