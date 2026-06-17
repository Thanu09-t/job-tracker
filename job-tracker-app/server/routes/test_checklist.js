import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/test-checklist — return key-value map of { [test_id]: checked_boolean }
router.get('/', (req, res) => {
    try {
        const rows = db.prepare('SELECT * FROM test_checklist').all();
        const map = {};
        for (const row of rows) {
            map[row.test_id] = row.checked === 1;
        }
        res.json(map);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/test-checklist/:testId — toggle checked status
router.put('/:testId', (req, res) => {
    const { testId } = req.params;
    const { checked } = req.body; // boolean

    try {
        const val = checked ? 1 : 0;
        db.prepare('INSERT OR REPLACE INTO test_checklist (test_id, checked) VALUES (?, ?)').run(testId, val);
        res.json({ success: true, testId, checked: checked });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/test-checklist/reset — reset all checks
router.post('/reset', (req, res) => {
    try {
        db.prepare('UPDATE test_checklist SET checked = 0').run();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
