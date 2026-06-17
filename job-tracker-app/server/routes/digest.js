import express from 'express';
import db from '../db.js';
import { matchScore } from './jobs.js';

const router = express.Router();

function todayStr() {
    return new Date().toISOString().split('T')[0];
}

function generateDigest() {
    const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
    const jobs = db.prepare('SELECT * FROM jobs ORDER BY posted_date DESC').all();
    const savedIds = new Set(
        db.prepare('SELECT job_id FROM saved_jobs').all().map((r) => r.job_id)
    );

    const scored = jobs
        .map((job) => {
            const { score, reasons } = matchScore(job, settings);
            return { ...job, tags: JSON.parse(job.tags || '[]'), match_score: score, match_reasons: reasons, is_saved: savedIds.has(job.id) };
        })
        .filter((j) => j.match_score >= 20)
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 10); // Top 10 matches for the digest

    const today = todayStr();
    const jobIds = JSON.stringify(scored.map((j) => j.id));

    // Upsert digest for today
    db.prepare(`
    INSERT INTO digests (digest_date, job_ids, generated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(digest_date) DO UPDATE SET job_ids = excluded.job_ids, generated_at = excluded.generated_at
  `).run(today, jobIds);

    return { date: today, jobs: scored, settings, generated_at: new Date().toISOString() };
}

// GET /api/digest — get today's digest (auto-generate if missing)
router.get('/', (req, res) => {
    const today = todayStr();
    const existing = db.prepare('SELECT * FROM digests WHERE digest_date = ?').get(today);

    if (existing) {
        // Rebuild full job objects from stored IDs
        const ids = JSON.parse(existing.job_ids);
        if (ids.length === 0) {
            // No matches — try freshly generating
            return res.json(generateDigest());
        }

        const savedIds = new Set(
            db.prepare('SELECT job_id FROM saved_jobs').all().map((r) => r.job_id)
        );

        const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
        const jobs = ids.map((id) => {
            const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
            if (!job) return null;
            const { score, reasons } = matchScore(job, settings);
            return { ...job, tags: JSON.parse(job.tags || '[]'), match_score: score, match_reasons: reasons, is_saved: savedIds.has(job.id) };
        }).filter(Boolean).sort((a, b) => b.match_score - a.match_score);

        return res.json({ date: existing.digest_date, jobs, settings, generated_at: existing.generated_at });
    }

    res.json(generateDigest());
});

// POST /api/digest/generate — force regenerate today's digest
router.post('/generate', (req, res) => {
    res.json(generateDigest());
});

export default router;
