import express from 'express';
import db from '../db.js';

const router = express.Router();

// ============================================
// MATCHING ALGORITHM
// ============================================
export function matchScore(job, settings) {
    if (!settings) return 0;
    
    // Check if there are any settings set at all
    const hasAnySettings = !!(settings.keywords || settings.locations || settings.work_mode || settings.experience_level || settings.skills);
    if (!hasAnySettings) return 0;

    let score = 30; // base score for matching any keyword

    // Keyword matching (comma separated)
    if (settings.keywords) {
        const keywords = settings.keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
        const titleLower = job.title.toLowerCase();
        const matchesKeyword = keywords.some(kw => titleLower.includes(kw));
        if (matchesKeyword) score += 25;
    }

    // Location matching (comma separated checkboxes/text)
    if (settings.locations) {
        const locations = settings.locations.split(',').map((l) => l.trim().toLowerCase()).filter(Boolean);
        const jobLocation = job.location.toLowerCase();
        const isMatch = locations.some((loc) => jobLocation.includes(loc));
        if (isMatch) score += 15;
    }

    // Work mode matching (comma separated checkboxes/text)
    if (settings.work_mode) {
        const modes = settings.work_mode.split(',').map((m) => m.trim().toLowerCase()).filter(Boolean);
        const jobMode = job.work_mode.toLowerCase();
        const isMatch = modes.some((mode) => jobMode.includes(mode));
        if (isMatch) score += 10;
    }

    // Experience level matching
    if (settings.experience_level) {
        if (job.experience_level.toLowerCase() === settings.experience_level.toLowerCase()) {
            score += 10;
        }
    }

    // Skills matching (comma separated keywords)
    if (settings.skills) {
        const userSkills = settings.skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
        const jobTags = JSON.parse(job.tags || '[]').map((t) => t.toLowerCase());
        const hasSkillMatch = jobTags.some(jobSkill => 
            userSkills.some(userSkill => jobSkill.includes(userSkill))
        );
        if (hasSkillMatch) score += 15;
    }

    // Posted date bonus (days ago <= 2)
    const postedDaysAgo = Math.floor((new Date() - new Date(job.posted_date)) / (1000 * 60 * 60 * 24));
    if (postedDaysAgo <= 2) {
        score += 5;
    }

    // Source bonus (LinkedIn)
    if (job.source === 'LinkedIn') {
        score += 5;
    }

    return Math.min(score, 100);
}

// GET /api/jobs/status-history — must be defined BEFORE /api/jobs/:id to avoid router conflict
router.get('/status-history', (req, res) => {
    try {
        const logs = db.prepare('SELECT * FROM status_history ORDER BY updated_at DESC LIMIT 10').all();
        res.json(logs.map(log => ({
            ...log,
            dateFormatted: new Date(log.updated_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/jobs — all jobs with status and filters
router.get('/', (req, res) => {
    const { work_mode, experience_level, source, status, search } = req.query;
    let query = `
        SELECT j.*, COALESCE(js.status, 'Not Applied') as status,
               (SELECT COUNT(*) FROM saved_jobs sj WHERE sj.job_id = j.id) > 0 as is_saved
        FROM jobs j
        LEFT JOIN job_statuses js ON js.job_id = j.id
        WHERE 1=1
    `;
    const params = [];

    if (work_mode) {
        query += ' AND j.work_mode = ?';
        params.push(work_mode);
    }
    if (experience_level) {
        query += ' AND j.experience_level = ?';
        params.push(experience_level);
    }
    if (source) {
        query += ' AND j.source = ?';
        params.push(source);
    }
    if (status) {
        query += " AND COALESCE(js.status, 'Not Applied') = ?";
        params.push(status);
    }
    if (search) {
        query += ' AND (j.title LIKE ? OR j.company LIKE ? OR j.description LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term);
    }

    query += ' ORDER BY j.posted_date DESC';
    
    try {
        const jobs = db.prepare(query).all(...params);
        const result = jobs.map((j) => ({ ...j, tags: JSON.parse(j.tags || '[]'), is_saved: !!j.is_saved }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/jobs/matched — jobs matched to user settings
router.get('/matched', (req, res) => {
    try {
        const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
        const jobs = db.prepare(`
            SELECT j.*, COALESCE(js.status, 'Not Applied') as status,
                   (SELECT COUNT(*) FROM saved_jobs sj WHERE sj.job_id = j.id) > 0 as is_saved
            FROM jobs j
            LEFT JOIN job_statuses js ON js.job_id = j.id
            ORDER BY j.posted_date DESC
        `).all();

        const scored = jobs
            .map((job) => {
                const score = matchScore(job, settings);
                return {
                    ...job,
                    tags: JSON.parse(job.tags || '[]'),
                    match_score: score,
                    is_saved: !!job.is_saved
                };
            })
            .filter((j) => j.match_score >= (settings.min_match_score || 0))
            .sort((a, b) => b.match_score - a.match_score);

        res.json({ jobs: scored, settings });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/jobs/:id
router.get('/:id', (req, res) => {
    try {
        const job = db.prepare(`
            SELECT j.*, COALESCE(js.status, 'Not Applied') as status,
                   (SELECT COUNT(*) FROM saved_jobs sj WHERE sj.job_id = j.id) > 0 as is_saved
            FROM jobs j
            LEFT JOIN job_statuses js ON js.job_id = j.id
            WHERE j.id = ?
        `).get(req.params.id);
        
        if (!job) return res.status(404).json({ error: 'Job not found' });
        res.json({ ...job, tags: JSON.parse(job.tags || '[]'), is_saved: !!job.is_saved });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/jobs/:id/status — update job status
router.put('/:id/status', (req, res) => {
    const jobId = parseInt(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });

    try {
        const job = db.prepare('SELECT title, company FROM jobs WHERE id = ?').get(jobId);
        if (!job) return res.status(404).json({ error: 'Job not found' });

        // Update status
        db.prepare(`
            INSERT INTO job_statuses (job_id, status, updated_at)
            VALUES (?, ?, datetime('now'))
            ON CONFLICT(job_id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at
        `).run(jobId, status);

        // Add history record
        db.prepare(`
            INSERT INTO status_history (job_id, job_title, company, status, updated_at)
            VALUES (?, ?, ?, ?, datetime('now'))
        `).run(jobId, job.title, job.company, status);

        res.json({ success: true, jobId, status });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
