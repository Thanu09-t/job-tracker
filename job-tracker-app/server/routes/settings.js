import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/settings
router.get('/', (req, res) => {
    try {
        const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/settings
router.put('/', (req, res) => {
    const { keywords, locations, work_mode, experience_level, skills, min_match_score } = req.body;

    try {
        db.prepare(`
            UPDATE settings
            SET keywords = ?, locations = ?, work_mode = ?, experience_level = ?, skills = ?, min_match_score = ?, updated_at = datetime('now')
            WHERE id = 1
        `).run(
            keywords || '',
            locations || '',
            work_mode || '',
            experience_level || '',
            skills || '',
            min_match_score !== undefined ? parseInt(min_match_score) : 40
        );

        const updated = db.prepare('SELECT * FROM settings WHERE id = 1').get();
        res.json({ success: true, settings: updated });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
