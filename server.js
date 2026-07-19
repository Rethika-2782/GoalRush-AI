'use strict';
/**
 * GoalRush AI — Express Backend Server
 * Serves the static frontend and exposes Gen AI API endpoints.
 * Falls back to rule-based responses when GEMINI_API_KEY is absent.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables from .env (if present)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

/* =========================================================
   PERFORMANCE MIDDLEWARE
   ========================================================= */

// Gzip compression — reduces HTTP payload sizes by 60-80%
app.use(compression());

/* =========================================================
   SECURITY MIDDLEWARE
   ========================================================= */

// HTTP security headers (CSP, X-Frame-Options, HSTS, etc.)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://cdn.jsdelivr.net',
          'https://cdnjs.cloudflare.com',
          'https://fonts.googleapis.com',
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
          'https://cdnjs.cloudflare.com',
        ],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
        imgSrc: ["'self'", 'data:', 'https://api.dicebear.com'],
        connectSrc: ["'self'"],
      },
    },
  })
);

// CORS — allow all origins (restrict to your domain in production)
app.use(cors());

// Prevent hidden files and sensitive paths from being exposed
app.use((req, res, next) => {
  if (req.path.startsWith('/.') || req.path.includes('/.')) {
    return res.status(404).json({ error: 'Not found.' });
  }
  next();
});

// Limit request body size to 10 KB to prevent payload attacks
app.use(express.json({ limit: '10kb' }));

// Global rate limit: 100 requests per IP per 15 minutes
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api', globalLimiter);

// Stricter AI endpoint rate limit: 50 calls per IP per 15 minutes
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'AI request limit exceeded. Please wait a moment.' },
});

// Serve static frontend files with Cache-Control headers for efficiency
// Checks /dist folder first (production build), falls back to root (dev mode)
const distExists = fs.existsSync(path.join(__dirname, 'dist'));
const staticOpts = { maxAge: '1d', etag: true, dotfiles: 'ignore', index: false }; // 24-hour browser cache for static assets
if (distExists) {
  console.log('[GoalRush AI] Production build detected. Serving from /dist folder.');
  app.use(express.static(path.join(__dirname, 'dist'), staticOpts));
} else {
  console.log('[GoalRush AI] Development mode. Serving from project root.');
  app.use(express.static(__dirname, staticOpts));
}

/* =========================================================
   GEMINI API SETUP
   ========================================================= */

let model = null;

if (process.env.GEMINI_API_KEY) {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: 'You are the AI Stadium Director and Operations Assistant for GoalRush AI at Northgate Arena. Generate responses strictly formatted in JSON, or short, friendly fan assistance messages, in accordance with the requested schema configurations.'
    });
    console.log('[GoalRush AI] Gemini API initialized successfully.');
  } catch (err) {
    console.error('[GoalRush AI] Failed to initialize Gemini API:', err.message);
  }
} else {
  console.log('[GoalRush AI] GEMINI_API_KEY not set — running with fallback AI handlers.');
}

/**
 * In-memory response cache for Gemini API calls.
 * Prevents duplicate API calls for identical prompts within a 5-minute TTL.
 * @type {Map<string, {value: any, expiresAt: number}>}
 */
const aiCache = new Map();
const AI_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Retrieves a cached Gemini response if it exists and has not expired.
 * @param {string} key - Cache key (typically the prompt or request signature).
 * @returns {any|null} Cached value, or null if expired/missing.
 */
function getCached(key) {
  const entry = aiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { aiCache.delete(key); return null; }
  return entry.value;
}

/**
 * Stores a value in the AI response cache.
 * @param {string} key - Cache key.
 * @param {any} value - Value to cache.
 */
function setCache(key, value) {
  aiCache.set(key, { value, expiresAt: Date.now() + AI_CACHE_TTL_MS });
}

/**
 * Strips markdown code-fence wrappers and parses JSON from Gemini responses.
 * @param {string} text - Raw text from Gemini API
 * @returns {Object|Array} Parsed JSON
 */
function cleanJsonResponse(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/s, '').trim();
  }
  return JSON.parse(cleaned);
}

/**
 * Sanitizes a string to remove control characters and cap its length.
 * @param {string} str - Input string
 * @param {number} maxLen - Maximum allowed length
 * @returns {string} Sanitized string
 */
function sanitize(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return str.replace(/[\x00-\x1F\x7F]/g, '').slice(0, maxLen);
}

/* =========================================================
   API ENDPOINTS
   ========================================================= */

/**
 * POST /api/generate-mission
 * Generates a single AI-powered fan mission using Gemini.
 */
app.post('/api/generate-mission', aiLimiter, async (req, res) => {
  const rawCat = req.body && req.body.category ? req.body.category : 'crowd';
  const VALID_CATS = ['eco', 'crowd', 'fan', 'sponsor', 'all'];
  const category = VALID_CATS.includes(rawCat) ? (rawCat === 'all' ? 'crowd' : rawCat) : 'crowd';

  if (model) {
    try {
      const prompt = `You are the AI Stadium Director for a smart stadium. Generate ONE creative fan mission for the category: "${category}".
Missions encourage fans to recycle, reroute to empty gates/parking, visit sponsor zones, or participate in stadium activities.
Return ONLY a valid JSON object (no markdown, no extra text):
{
  "id": "m_ai_${Date.now()}",
  "title": "Short actionable mission title",
  "cat": "${category}",
  "icon": "FontAwesome solid class (e.g. fa-recycle, fa-door-open, fa-tag, fa-people-group, fa-square-parking)",
  "difficulty": "Easy or Medium or Hard",
  "xp": 60,
  "gc": 30,
  "status": "available",
  "timeLeft": 3600,
  "ai": "1-2 sentence rationale explaining how this mission improves crowd flow, sustainability, or fan experience."
}`;
      const result = await model.generateContent(prompt);
      const mission = cleanJsonResponse(result.response.text());
      // Validate the returned schema before sending
      if (
        !mission.id || !mission.title || !VALID_CATS.includes(mission.cat) ||
        typeof mission.xp !== 'number' || typeof mission.gc !== 'number'
      ) {
        throw new Error('Invalid mission schema from Gemini');
      }
      return res.json(mission);
    } catch (err) {
      console.error('[generate-mission] Gemini error, using fallback:', err.message);
    }
  }

  // Structured local fallback missions per category
  const fallbacks = {
    eco:     { title: 'Recycle plastic cups in Section 114',  icon: 'fa-recycle',        difficulty: 'Easy',   xp: 60, gc: 30, ai: '[Fallback] Waste bins are at 80% capacity. Help by recycling to keep walkways clear.' },
    crowd:   { title: 'Exit via East Gate after match',       icon: 'fa-door-open',       difficulty: 'Medium', xp: 90, gc: 45, ai: '[Fallback] Main Gate is at 92% capacity. Exiting East reduces wait by 7 minutes.' },
    fan:     { title: 'Start the Section 114 Wave!',          icon: 'fa-people-group',    difficulty: 'Easy',   xp: 50, gc: 25, ai: '[Fallback] Section 114 decibel levels are low. A wave boosts stadium atmosphere.' },
    sponsor: { title: 'Grab a Coca-Cola at Food Court C',     icon: 'fa-burger',          difficulty: 'Easy',   xp: 60, gc: 50, ai: '[Fallback] Food Court C has 10% capacity. Coca-Cola offers double GC now.' },
  };
  const f = fallbacks[category] || fallbacks.crowd;
  res.json({ id: `m_fallback_${Date.now()}`, ...f, cat: category, status: 'available', timeLeft: 3600, progress: 0 });
});

/**
 * POST /api/fan-assistant
 * Answers fan queries using Gemini, with a rule-based fallback.
 */
app.post('/api/fan-assistant', aiLimiter, async (req, res) => {
  const rawMsg = req.body && req.body.message ? req.body.message : '';
  const message = sanitize(rawMsg, 300);
  if (!message) return res.status(400).json({ error: 'message field is required and must be a non-empty string.' });

  if (model) {
    try {
      const prompt = `You are a helpful AI Fan Assistant at Northgate Arena.
Match: ROYAL FC 2-1 ATLAS UNITED (67th minute).
Fan: Section 114, Row F, Seat 22. Recommended Gate: D.
GoalCredits balance: 12,540 GC. Season XP: 4,280.
Nearest exit: Exit W1 (40 m away). Both exits clear.
Parking Zone B: 140 spaces free, 3 mins walk.
Food Court C: shortest queue, ~3 min wait. Food Court A: ~14 min.
Fan query: "${message}"
Answer in 1-2 friendly, stadium-specific sentences.`;
      const result = await model.generateContent(prompt);
      return res.json({ response: result.response.text().trim() });
    } catch (err) {
      console.error('[fan-assistant] Gemini error, using fallback:', err.message);
    }
  }

  // Rule-based fallback
  const t = message.toLowerCase();
  let response;
  if      (t.includes('seat'))                        response = "Your seat is Section 114, Row F, Seat 22 — use Gate D for the shortest queue right now.";
  else if (t.includes('park'))                        response = "Parking Zone B is best: 58% full with 140 spaces free, about 3 minutes from Gate D.";
  else if (t.includes('food') || t.includes('queue')) response = "Food Court C has a ~3 min wait — much better than the 14 min wait at Food Court A.";
  else if (t.includes('mission'))                     response = "You have active missions: 'Recycle a bottle' (+50 XP) and 'Visit Food Court C' (+60 XP). Check the Missions tab!";
  else if (t.includes('credit') || t.includes('balance')) response = "Your balance is 12,540 GC and 4,280 XP this season.";
  else if (t.includes('match') || t.includes('schedule')) response = "Royal FC leads Atlas United 2-1 in the 67th minute. Next home game is the Continental Cup quarterfinal in 3 days.";
  else if (t.includes('exit') || t.includes('emergency')) response = "Your nearest emergency exit is Exit W1, ~40 m from Section 114. Both exits are clear.";
  else response = "I can help with seats, parking, food queues, missions, GoalCredits, and match schedules. Just ask!";

  res.json({ response: `[Fallback] ${response}` });
});

/**
 * GET /api/director-recommendations
 * Returns AI-generated stadium operations recommendations.
 * Responses are cached for 5 minutes to avoid duplicate Gemini calls.
 */
app.get('/api/director-recommendations', async (req, res) => {
  const CACHE_KEY = 'director-recommendations';
  const cached = getCached(CACHE_KEY);
  if (cached) return res.json(cached);

  if (model) {
    try {
      const prompt = `You are an AI sports stadium operations manager. Given these sensor readings:
- Gate A: 82% congested (11 min wait)
- Food Court A: 14 min wait
- Parking Zone A: 96% full, Zone B: 58% full
- Concourse B bins: 88% capacity
Generate exactly 5 recommendations as a JSON array with fields: icon (FA solid class), text, impact, tone ("good" or "warn").
Return ONLY valid JSON, no markdown.`;
      const result = await model.generateContent(prompt);
      const recs = cleanJsonResponse(result.response.text());
      if (!Array.isArray(recs) || recs.length === 0) throw new Error('Invalid recommendations array');
      setCache(CACHE_KEY, recs);
      return res.json(recs);
    } catch (err) {
      console.error('[director] Gemini error, using fallback:', err.message);
    }
  }
  const fallback = [
    { icon: 'fa-door-open',    text: '[Fallback] Open Gate C — reduces Gate A congestion by ~31%.',            impact: '+31% flow',         tone: 'good' },
    { icon: 'fa-user-shield',  text: '[Fallback] Deploy 4 security staff to Concourse B before half-time.',    impact: 'Risk ↓ 18%',        tone: 'warn' },
    { icon: 'fa-broom',        text: '[Fallback] Increase cleaning at Food Court A — bins at 88% capacity.',   impact: 'Overflow ↓ 40%',    tone: 'warn' },
    { icon: 'fa-utensils',     text: '[Fallback] Open reserve counter #7 to absorb half-time demand spike.',   impact: 'Wait ↓ 5 min',      tone: 'good' },
    { icon: 'fa-car',          text: '[Fallback] Redirect Zone A traffic to Zone B parking.',                   impact: 'Occupancy balanced', tone: 'good' },
  ];
  res.json(fallback);
});

/**
 * GET /api/match-summary
 * Returns an AI-generated tactical match summary and MOTM prediction.
 * Responses are cached for 5 minutes to avoid duplicate Gemini calls.
 */
app.get('/api/match-summary', async (req, res) => {
  const CACHE_KEY = 'match-summary';
  const cached = getCached(CACHE_KEY);
  if (cached) return res.json(cached);

  if (model) {
    try {
      const prompt = `Generate a concise tactical match summary for:
- Royal FC 2 : 1 Atlas United (67')
- Possession: 58% Royal FC / 42% Atlas United
- Shots: 14 (Royal FC) / 9 (Atlas United)
- Goals: Royal FC #9 (12', 63'), Atlas United #11 (58')
Return ONLY valid JSON (no markdown):
{ "summary": "2-3 sentence tactical summary", "motm": { "name": "Player name", "seed": "AvatarSeed", "stats": "Key stats" } }`;
      const result = await model.generateContent(prompt);
      const data = cleanJsonResponse(result.response.text());
      if (!data.summary || !data.motm) throw new Error('Invalid match summary schema');
      setCache(CACHE_KEY, data);
      return res.json(data);
    } catch (err) {
      console.error('[match-summary] Gemini error, using fallback:', err.message);
    }
  }
  res.json({
    summary: "[Fallback] Royal FC dominated possession and forced three defensive turnovers in Atlas United's half. Despite a counter-attack equalizer, Royal FC's immediate brace demonstrates strong tactical resilience and finishing.",
    motm: { name: 'Royal FC #9', seed: 'Player9', stats: '2 goals, 4 key passes, 87% pass accuracy' },
  });
});

/**
 * GET /api/optimize-fixtures
 * Returns AI-optimized tournament fixtures.
 * Responses are cached for 5 minutes to avoid duplicate Gemini calls.
 */
app.get('/api/optimize-fixtures', async (req, res) => {
  const CACHE_KEY = 'optimize-fixtures';
  const cached = getCached(CACHE_KEY);
  if (cached) return res.json(cached);

  if (model) {
    try {
      const prompt = `You are the AI Tournament Operations Assistant for a football league.
Generate an optimized fixture list for the upcoming 4 quarterfinals.
The goals are:
- Space out high-attendance matches to prevent neighborhood parking congestion.
- Avoid timing conflicts with other major city events.
- Balance rest days for competing teams.
Teams:
1. Royal FC vs Desert Hawks (High attendance expected)
2. Atlas United vs Iron Bulls (Medium attendance)
3. Coastal Kings vs Northgate FC (Low attendance)
4. Sunrise SC vs Vega Rovers (Medium attendance)
City Events conflict: City Marathon on Sat morning (closes roads near stadium).
Generate exactly 4 optimized fixtures as a JSON array where each item has:
- match: "Home vs Away"
- originalTime: "Original scheduled time"
- optimizedTime: "Optimized scheduled time (recommend Sat evening or Sun)"
- restDays: "Rest days for home/away teams, e.g. 5 days / 6 days"
- rationale: "1-sentence AI optimization reason (e.g. shifts match to Sunday afternoon to avoid the Saturday morning city marathon road closures)"
Return ONLY valid JSON (no markdown, no extra text).`;
      const result = await model.generateContent(prompt);
      const fixtures = cleanJsonResponse(result.response.text());
      if (!Array.isArray(fixtures) || fixtures.length === 0) throw new Error('Invalid fixtures array');
      setCache(CACHE_KEY, fixtures);
      return res.json(fixtures);
    } catch (err) {
      console.error('[optimize-fixtures] Gemini error, using fallback:', err.message);
    }
  }
  const fallback = [
    { match: 'Royal FC vs Desert Hawks', originalTime: 'Sat 14:00', optimizedTime: 'Sat 19:30', restDays: '6 days / 5 days', rationale: '[Fallback] Rescheduled to Saturday evening to allow road closures from the morning Marathon to clear.' },
    { match: 'Atlas United vs Iron Bulls', originalTime: 'Sat 17:00', optimizedTime: 'Sun 14:00', restDays: '5 days / 5 days', rationale: '[Fallback] Moved to Sunday afternoon to balance public transit load and avoid back-to-back stadium crowds.' },
    { match: 'Sunrise SC vs Vega Rovers', originalTime: 'Sun 15:00', optimizedTime: 'Sun 17:30', restDays: '5 days / 6 days', rationale: '[Fallback] Slotted for Sunday evening to maximize broadcast viewership window without conflicting with local transit peak.' },
    { match: 'Coastal Kings vs Northgate FC', originalTime: 'Sun 18:00', optimizedTime: 'Mon 19:45', restDays: '6 days / 5 days', rationale: '[Fallback] Assigned to Monday Night Football to provide maximum recovery time for Northgate FC after their travel leg.' },
  ];
  res.json(fallback);
});

/* =========================================================
   HEALTH + 404 + SPA FALLBACK
   ========================================================= */
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'goalrush-ai',
    aiEnabled: Boolean(model),
    timestamp: new Date().toISOString(),
  });
});

app.get('*', (_req, res) => {
  const targetDir = fs.existsSync(path.join(__dirname, 'dist')) ? 'dist' : '';
  res.sendFile(path.join(__dirname, targetDir, 'index.html'));
});

// Global error handler — never leak stack traces to clients
app.use((err, _req, res, _next) => {
  console.error('[GoalRush AI] Unhandled error:', err.message);
  const status = err.status || err.statusCode || 500;
  const errorMsg = status === 500 ? 'Internal server error.' : err.message;
  res.status(status).json({ error: errorMsg });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[GoalRush AI] Server running → http://localhost:${PORT}`);
  });
}

app.clearCacheForTesting = () => {
  aiCache.clear();
};

module.exports = app;

