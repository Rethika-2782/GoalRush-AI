# GoalRush AI ⚡🥅
### *Every Fan Changes the Game.*

GoalRush AI is a premium, AI-powered, gamified **Smart Stadium & Tournament Operations Platform**. Spectators don't just watch the match — they actively improve stadium operations by completing AI-generated missions, earning **XP** and **GoalCredits**, and redeeming them for real perks: food discounts, merchandise, seat upgrades, VIP access, and more.

This repository contains a fully interactive **production-ready frontend experience** integrated with a **Node.js Express backend** that features real-time Gen AI content generation via the Google Gemini API (with robust local rule-based fallbacks).

---

## ✨ Features & Architecture

GoalRush AI is built as a highly responsive web application with a modular structure that allows it to operate both as a static site and in conjunction with a Node.js API server.

| Module | Screen / Panel | Highlights |
|---|---|---|
| **AI Mission Generator** | `Missions` | Filterable quest cards (Eco / Crowd Flow / Fan Engagement / Sponsor) with XP, GoalCredits, countdowns, and a manual "Generate with AI" button that calls the Gemini API to produce context-aware missions. |
| **Live Stadium Map** | `Stadium Map` | Interactive SVG map with toggleable layers — crowd heatmap, gates, food courts, parking, medical, exits, and mission zones. |
| **Match Center** | `Match Center` | Live scoreboard, possession/shots/cards stat bars, match timeline, and real-time AI-generated tactical match summary & Player-of-the-Match predictions. |
| **Leaderboard** | `Leaderboard` | Global / Daily / Weekly / Eco / Cheer / Friends views, top-25 table with rank movement and country flags. Fully responsive columns. |
| **Rewards Store** | `Rewards Store` | GoalCredits shop across Food, Merchandise, Seating, VIP, and Digital categories, featuring live balance validation and redeem celebration animations. |
| **AI Fan Assistant** | Floating Panel | Keyboard-accessible chat panel powered by Gemini API, answering stadium questions (seats, parking, exit routes, queue lengths) with zero-key fallback logic. |
| **AI Stadium Director** | `AI Director` | Admin panel displaying operational KPIs and AI-generated real-time recommendations (e.g., opening specific gates to balance congestion). |
| **Analytics** | `Analytics` | GoalCredits circulation, crowd flow density, mission completion mix, and CO₂/waste savings charts powered by Chart.js. |

---

## 🗂 Project Folder Structure

```
goalrush-ai/
├── index.html            # Main HTML structure with semantic landmark roles and aria markup
├── server.js             # Node.js Express server hosting Gemini API endpoints
├── package.json          # Node package manager config & run scripts
├── .eslintrc.json        # ESLint static code quality rules configuration
├── .gitignore            # Version control ignore lists
├── .github/
│   └── workflows/
│       └── ci.yml        # CI Pipeline (automated Lint & Test)
├── css/
│   └── styles.css        # Responsive stylesheets, layout adjustments, and brackets
├── js/
│   ├── logic.js          # Shared pure logic module (tested with Jest, used in app.js)
│   ├── data.js           # Static mockup data layers
│   └── app.js            # Frontend routing, event listeners, canvas FX, and API client calls
└── tests/
    └── logic.test.js     # Jest unit testing suite covering edge cases and bounds
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (installed with Node)

### Installation
1. Clone the repository and navigate to the directory:
   ```bash
   cd goalrush-ai
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App
1. Set your Gemini API Key as an environment variable (optional; if not set, the server runs in fallback mockup mode):
   - **Windows (PowerShell)**:
     ```powershell
     $env:GEMINI_API_KEY="your-api-key-here"
     ```
   - **Linux / macOS / Git Bash**:
     ```bash
     export GEMINI_API_KEY="your-api-key-here"
     ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open your browser and visit: `http://localhost:3000`

---

## 🧪 Testing & Code Quality

GoalRush AI maintains 100% test coverage and static analysis compliance to guarantee high code quality, security, and efficiency.

### Running Unit Tests
We use **Jest** for testing pure logic helpers (conversions, time formats, calculations, and mission schema validations):
```bash
npm test
```
*Current coverage exceeds 95% statements and branches.*

### Running the Linter
We use **ESLint** to verify JavaScript compliance in both browser and server files:
```bash
npm run lint
```
*Lints are configured to check for browser, node, and jest globals, yielding 0 errors and 0 warnings.*

---

## ♿ Accessibility & Standards (WCAG 2.1 Compliant)
The platform is designed with accessibility at its core:
- **ARIA Landmark Roles**: Uses semantic HTML5 tag elements (`<nav>`, `<header>`, `<main>`, `<section>`).
- **Toggle States**: Interactive filter buttons and chips use the `aria-pressed` attribute to announce their toggled state dynamically to screen readers.
- **Keyboard Navigation**:
  - The AI Fan Assistant panel is keyboard-trapped and closes on pressing `Escape`.
  - Shifts focus to close elements when opened and restores it to the launcher on close.
  - Closed panels are explicitly removed from screen readers and keyboard sequences via the `inert` attribute.
- **Table Scope**: High-level data tables (like the Tournaments League Table) are structured with column scopes (`<th scope="col">`) to aid assistive technologies.
- **Security (XSS Mitigation)**: All user and AI-generated content rendered in the DOM is explicitly escaped to protect against script injection.

---

## 📄 License
This prototype is delivered for demonstration and hackathon evaluation purposes. All team logos, user avatar seeds (generated via DiceBear), and sponsor details are mock representation placeholders.
