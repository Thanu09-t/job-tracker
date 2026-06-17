import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/saved — all saved jobs with full details
router.get('/', (req, res) => {
    const rows = db.prepare(`
    SELECT j.*, s.saved_at
    FROM saved_jobs s
    JOIN jobs j ON j.id = s.job_id
    ORDER BY s.saved_at DESC
  `).all();

    const result = rows.map((j) => ({ ...j, tags: JSON.parse(j.tags || '[]'), is_saved: true }));
    res.json(result);
});

// POST /api/saved/:jobId — save a job
router.post('/:jobId', (req, res) => {
    const jobId = parseInt(req.params.jobId);
    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    try {
        db.prepare('INSERT INTO saved_jobs (job_id) VALUES (?)').run(jobId);
        res.json({ success: true, saved: true });
    } catch (err) {
        // Already saved — idempotent
        res.json({ success: true, saved: true, already: true });
    }
});

// DELETE /api/saved/:jobId — unsave a job
router.delete('/:jobId', (req, res) => {
    const jobId = parseInt(req.params.jobId);
    db.prepare('DELETE FROM saved_jobs WHERE job_id = ?').run(jobId);
    res.json({ success: true, saved: false });
});

export default router;
