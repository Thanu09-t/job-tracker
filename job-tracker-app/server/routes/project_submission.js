import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/project-submission
router.get('/', (req, res) => {
    try {
        const submission = db.prepare('SELECT * FROM project_submission WHERE id = 1').get();
        res.json({
            lovableLink: submission.lovable_link || '',
            githubLink: submission.github_link || '',
            deployedUrl: submission.deployed_url || ''
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/project-submission
router.put('/', (req, res) => {
    const { lovableLink, githubLink, deployedUrl } = req.body;

    try {
        db.prepare(`
            UPDATE project_submission
            SET lovable_link = ?, github_link = ?, deployed_url = ?, updated_at = datetime('now')
            WHERE id = 1
        `).run(
            lovableLink || '',
            githubLink || '',
            deployedUrl || ''
        );

        const updated = db.prepare('SELECT * FROM project_submission WHERE id = 1').get();
        res.json({
            success: true,
            lovableLink: updated.lovable_link || '',
            githubLink: updated.github_link || '',
            deployedUrl: updated.deployed_url || ''
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
