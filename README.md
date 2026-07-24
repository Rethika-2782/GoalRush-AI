# GoalRush AI ⚡🥅
### *Every Fan Changes the Game.*

[![CI](https://github.com/your-username/goalrush-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/goalrush-ai/actions)
![Tests](https://img.shields.io/badge/tests-70%20passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![ESLint](https://img.shields.io/badge/eslint-0%20errors-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

Live Link : https://shimmering-halva-1f455f.netlify.app/

---

Experience  : 

    🏟️ GoalRush AI | Smart Stadium Experience Platform

As part of Virtual PromptWars – Challenge 4 by Hack2Skill, my project GoalRush AI is currently ranked 414 out of 43,178 participants, placing it in the top 1%.

• Attempt 1 : 48.06 / 100
• Attempt 2 : 88.95 / 100
• Attempt 3 : 93.92 / 100

GoalRush AI is designed to enhance the stadium experience by integrating AI-driven insights with real-time fan engagement. The platform enables smarter crowd management, reduces waiting times, and introduces interactive elements that actively involve fans during live events.

Key Features
 • AI-based gate recommendations to optimize crowd flow
 • Intelligent food court suggestions to minimize queues
 • Gamified sustainability and engagement missions
 • Real-time match interaction through prediction activities
 • AI-powered assistant for on-demand support
Projected Impact
 • Up to 30% improvement in crowd distribution
 • Approximately 25% reduction in waiting times
 • Increased overall fan engagement

Developed as a hackathon-ready UI/UX prototype within 24 hours using React and Tailwind CSS.

🌐 Live Demo 

Attempt 1 : https://lnkd.in/g-uA4g7Z

Attempt 2 : https://lnkd.in/gKSXacRr

Attempt 3 : https://lnkd.in/gJvdcUXg


Currently in the top 1%, and continuously working towards further improvement and refinement.

## 🎯 Problem Statement Alignment — Challenge 4: Smart Stadiums & Tournament Operations

Traditional stadiums face three critical, unresolved operational challenges:

| Challenge | Impact | GoalRush AI Solution |
|---|---|---|
| **Unbalanced crowd flow** | Gate congestion, long queues, safety risks | AI-generated Crowd Flow missions redirect fans to open gates/parking with real-time Gemini recommendations |
| **Low fan engagement** | Poor stadium atmosphere, reduced sponsorship value | Gamified mission engine rewards eco behavior, fan participation, and sponsor interactions with XP & GoalCredits |
| **Inefficient operations** | Food court overload, waste overflow, parking jams | AI Stadium Director analyzes simulated IoT sensor data and generates real-time operational recommendations via Gemini API |

GoalRush AI is a **production-ready Smart Stadium & Fan Gamification Platform** that directly addresses all three challenges by integrating Google Gemini generative AI into the core stadium operations loop.

---

## 🤖 Gen AI Integration — How Gemini Transforms Stadium Operations

GoalRush AI uses the **Google Gemini 1.5 Flash** model through a secure Express backend (`server.js`). The model is initialized with a **system instruction** that scopes its behavior to stadium operations, ensuring consistent, schema-compliant JSON responses. All Gen AI features have robust rule-based fallbacks so the platform works even without an API key.

### System Instruction (Prompt Safety)
```javascript
model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  systemInstruction: 'You are the AI Stadium Director and Operations Assistant for GoalRush AI at Northgate Arena. Generate responses strictly formatted in JSON, or short, friendly fan assistance messages, in accordance with the requested schema configurations.'
});
```

### AI Endpoints

| Endpoint | Method | Gemini Role |
|---|---|---|
| `/api/generate-mission` | `POST` | Generates a contextually-aware, schema-validated fan mission for the requested category (eco/crowd/fan/sponsor). Missions include XP rewards, actionable instructions, and an AI rationale. |
| `/api/fan-assistant` | `POST` | Answers fan stadium queries (seat locations, parking, food court queues, exit routes) using real-time stadium context injected into the Gemini prompt. |
| `/api/director-recommendations` | `GET` | Analyses simulated IoT sensor readings (gate congestion %, bin capacity %, parking occupancy) and produces 5 prioritized, categorized operational recommendations. |
| `/api/match-summary` | `GET` | Generates a tactical match commentary and Player-of-the-Match prediction from live match statistics. |

### AI Safety & Reliability
- All Gemini responses are **schema-validated** before reaching the client (`isValidMission()` guard in `logic.js`).
- Malformed responses are caught and swapped for structured **rule-based fallbacks** — the client never receives invalid data.
- User input is **sanitized** via `sanitize()` before being injected into prompts (max 300 chars, strips control characters).
- Gemini API calls are **rate-limited** to 50 requests per IP per 15 minutes via `express-rate-limit`.
- **In-memory response caching** (5-minute TTL) prevents duplicate Gemini API calls for identical requests.

---

## ✨ Full Platform Features

GoalRush AI is a multi-screen, single-page application with 10 functional views:

| View | Feature Highlights |
|---|---|
| **Home Dashboard** | Real-time countdown, active mission cards, leaderboard preview, store highlights, tournament bracket preview |
| **AI Mission Generator** | Filter by category (Eco/Crowd/Fan/Sponsor), real-time countdown timers, XP/GC rewards, "Generate with AI" button calls Gemini |
| **Live Stadium Map** | Interactive SVG map, toggleable layers: heatmap, gates, food courts, parking, medical, missions, exits |
| **Match Center** | Live scoreboard, stat bars (possession, shots, cards, fouls), match timeline, AI match summary & MOTM via Gemini |
| **Leaderboard** | Global/Daily/Weekly/Eco tabs, top-25 with rank Δ, country flags, medal emoji for podium positions |
| **Rewards Store** | Category-filtered GC shop, live balance validation, purchase celebration with particle animation |
| **Fan Profile** | XP ring progress, eco/security/sportsmanship scores, badge grid, mission history, dynamic avatar from email login |
| **Tournaments** | Knockout bracket renderer, League Table with W/D/L/GD/Pts, AI fixture optimizer |
| **AI Director (Admin)** | Live operational KPIs, AI-generated recommendations with impact scores via Gemini |
| **Analytics** | 4 Chart.js panels: GoalCredits circulation, crowd flow 24h, mission category mix, CO₂/waste saved |

---

## 🗂 Project Architecture

```
goalrush-ai/
├── index.html                  # Semantic HTML5 SPA with ARIA landmarks
├── server.js                   # Node.js Express backend — Gemini API, security, caching
├── build.js                    # Production build pipeline → /dist
├── package.json                # npm config, scripts: start, build, test, lint
├── .env                        # GEMINI_API_KEY (gitignored)
├── .eslintrc.json              # ESLint: 0 errors, 0 warnings
├── .gitignore                  # node_modules, dist, coverage, .env excluded
├── CONTRIBUTING.md             # Development guidelines and PR process
├── SECURITY.md                 # Security policy and vulnerability reporting
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions: lint + test + build (Node 18 & 20)
├── css/
│   └── styles.css              # CSS custom properties, glassmorphism, responsive grid
├── js/
│   ├── logic.js                # Pure logic module — 100% test coverage
│   ├── data.js                 # Static stadium/fan/match seed data
│   └── app.js                  # SPA router, canvas FX, API clients, auth, event wiring
├── tests/
│   ├── logic.test.js           # 50 Jest unit tests — 100% coverage (jsdom environment)
│   └── server.test.js          # 20 supertest integration tests — all 4 endpoints + security
└── dist/                       # Optimized production build output (auto-generated)
    ├── index.html
    ├── css/styles.css
    └── js/{logic,data,app}.js
```

---

## 🧪 Testing & Code Quality

GoalRush AI maintains a comprehensive test suite achieving **100% code coverage** across all metrics.

### Test Results
```
Test Suites: 2 passed, 2 total
Tests:       70 passed, 70 total

----------|---------|----------|---------|---------|
File      | % Stmts | % Branch | % Funcs | % Lines |
----------|---------|----------|---------|---------|
All files |   100   |    100   |   100   |   100   |
 logic.js |   100   |    100   |   100   |   100   |
----------|---------|----------|---------|---------|
```

### Unit Tests — Logic Module (50 tests, Jest + jsdom)
```bash
npm run test:unit
```
- **50 test cases** across 12 test suites covering formatting, validation, filtering, calculations, schema guards, and browser environment export paths.
- **100% statement, branch, function, and line coverage**.

### Integration Tests — API Endpoints (20 tests, supertest)
```bash
npm run test:integration
```
- `POST /api/generate-mission` — 6 tests: schema validation, category handling, graceful fallback.
- `POST /api/fan-assistant` — 6 tests: message handling, 400 validation, input sanitization, keyword routing.
- `GET /api/director-recommendations` — 3 tests: array response, field structure, count validation.
- `GET /api/match-summary` — 3 tests: response structure, MOTM fields, cache verification.
- `GET /*` wildcard — 1 test: SPA HTML delivery for undefined routes.
- Security — 1 test: 413 Payload Too Large rejection for >10KB requests.

### Static Analysis (ESLint)
```bash
npm run lint
```
Enforces consistent style and catches bugs across `js/`, `tests/`, and `server.js`. **0 errors, 0 warnings**.

### CI Pipeline (GitHub Actions)
Every push and pull request to `main`/`master` automatically runs lint → unit tests → integration tests → build on **Node.js 18 and 20**.

---

## 🔒 Security Implementation

See [SECURITY.md](SECURITY.md) for the full security policy.

| Measure | Implementation |
|---|---|
| **HTTP Security Headers** | `helmet` — sets CSP, X-Frame-Options, HSTS, X-XSS-Protection, CORP headers |
| **Rate Limiting** | `express-rate-limit` — 100 req/15min globally; 50 req/15min for AI endpoints |
| **Input Sanitization** | `sanitize()` strips control characters and caps user input at 300 chars before Gemini injection |
| **Payload Size Limit** | `express.json({ limit: '10kb' })` prevents large payload attacks (returns 413) |
| **XSS Prevention** | `escapeHtml()` escapes all dynamic DOM content before rendering |
| **Prompt Safety** | Gemini `systemInstruction` scopes model behavior to stadium operations |
| **Secrets Management** | API keys loaded from `.env` file, excluded from git via `.gitignore` |
| **Schema Validation** | Gemini responses validated against strict schema before client delivery |
| **Error Handling** | Global Express error handler preserves HTTP status codes; never leaks stack traces |

---

## ⚡ Performance & Efficiency

| Optimisation | Detail |
|---|---|
| **Gzip Compression** | `compression` middleware reduces HTTP response sizes by 60–80% |
| **Static Asset Caching** | `Cache-Control: max-age=86400` (24h) + ETag on CSS/JS/image assets |
| **Server-Side AI Cache** | In-memory 5-minute TTL cache prevents duplicate Gemini API calls |
| **Client-Side API Cache** | 30-second TTL memory cache in `app.js` prevents redundant fetches on tab switching |
| **Production Build** | `npm run build` → `/dist` folder with whitespace-stripped CSS and cleaned JS |
| **Debounced Filters** | Mission and rewards filter changes are debounced to prevent excessive re-renders |
| **Lazy Canvas FX** | Particle system uses `requestAnimationFrame` and filters dead particles every frame |

---

## ♿ Accessibility (WCAG 2.1 AA)

- **Skip Navigation**: `<a href="#viewport" class="skip-nav">Skip to main content</a>` (WCAG 2.4.1)
- **ARIA Landmark Roles**: `<nav aria-label="Main Navigation">`, `<main aria-label="Main content">`, `<header>`, `<section>`
- **Dynamic ARIA States**: `aria-pressed` on all filter buttons, `aria-expanded` on hamburger/chat launcher, `aria-haspopup` on dialog triggers
- **Keyboard Trapping**: AI Fan Assistant panel traps focus; `Escape` closes and returns focus to launcher; closed panels use `inert`
- **Screen Reader Announcements**: `aria-live="polite"` on chat message thread
- **Table Structure**: Leaderboard and League Table use `<th scope="col">` for screen-reader column association
- **Focus Indicators**: `:focus-visible` outline using `--neon-green` color on all interactive elements

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18.0.0

### Installation
```bash
git clone https://github.com/your-username/goalrush-ai.git
cd goalrush-ai
npm install
```

### Configure Gen AI (Required for real AI responses)
Create a `.env` file in the project root:
```
GEMINI_API_KEY=your_google_ai_studio_key_here
```
Get a free key at: https://aistudio.google.com/app/apikey

### Run
```bash
# Development server (serves from project root)
npm start

# Production build then serve
npm run build
npm start
```
Open: **http://localhost:3000**

### Full Command Reference
```bash
npm start              # Start Express server
npm run build          # Build optimized /dist bundle
npm test               # Run all 70 tests with 100% coverage
npm run test:unit      # Run 50 unit tests with coverage
npm run test:integration # Run 20 API integration tests
npm run lint           # Static analysis (0 errors, 0 warnings)
npm run lint:fix       # Auto-fix linting issues
```

---

## 📄 License
Delivered for hackathon evaluation. Stadium/team logos, avatar seeds (DiceBear), and sponsor details are mock placeholders.
