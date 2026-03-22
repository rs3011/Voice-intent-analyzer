// src/server.js
// Main Express server — voice intent pipeline backend

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { extractIntent } = require('./intentExtractor');

const app = express();
const PORT = process.env.PORT || 4000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';

// ─── Middleware ────────────────────────────────────────────────────────────────

app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ['GET', 'POST'],
}));

app.use(express.json({ limit: '1mb' }));

// Serve the demo frontend from /public
app.use(express.static(path.join(__dirname, '../public')));

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * Health check
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Extract intent from a text transcript
 * POST /api/extract-intent
 * Body: { "transcript": "Remind me to take medicine at 8 PM" }
 */
app.post('/api/extract-intent', async (req, res) => {
  const { transcript } = req.body;

  if (!transcript) {
    return res.status(400).json({
      error: 'Missing required field: transcript',
    });
  }

  try {
    console.log(`[extract-intent] Input: "${transcript}"`);

    const result = await extractIntent(transcript);

    console.log(`[extract-intent] Output:`, result);

    res.json(result);
  } catch (err) {
    console.error('[extract-intent] Error:', err.message);

    // Surface a clean error to the client
    const isApiError = err.message?.includes('API') || err.status;
    res.status(isApiError ? 502 : 500).json({
      error: isApiError
        ? 'Upstream API error. Check your GEMINI_API_KEY.'
        : 'Intent extraction failed.',
      detail: err.message,
    });
  }
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🎤 Voice Intent Pipeline running`);
  console.log(`   Backend API : http://localhost:${PORT}/api`);
  console.log(`   Demo UI     : http://localhost:${PORT}`);
  console.log(`   CORS origin : ${ALLOWED_ORIGIN}\n`);
});

// Export for serverless deployment (Vercel)
module.exports = app;
