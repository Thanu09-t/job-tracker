import express from 'express';
import cors from 'cors';
import settingsRouter from './routes/settings.js';
import jobsRouter from './routes/jobs.js';
import savedRouter from './routes/saved.js';
import digestRouter from './routes/digest.js';
import testChecklistRouter from './routes/test_checklist.js';
import projectSubmissionRouter from './routes/project_submission.js';

const app = express();
const PORT = 3001;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ============================================
// ROUTES
// ============================================
app.use('/api/settings', settingsRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/saved', savedRouter);
app.use('/api/digest', digestRouter);
app.use('/api/test-checklist', testChecklistRouter);
app.use('/api/project-submission', projectSubmissionRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// ============================================
// START
// ============================================
app.listen(PORT, () => {
    console.log(`\n🚀 Job Tracker API running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
