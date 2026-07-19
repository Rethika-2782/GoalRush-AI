# Contributing to GoalRush AI

Thank you for your interest in contributing to GoalRush AI! This document provides guidelines and instructions for contributing.

## Development Setup

### Prerequisites
- Node.js ≥ 18.0.0
- npm (included with Node.js)

### Getting Started
```bash
git clone https://github.com/your-username/goalrush-ai.git
cd goalrush-ai
npm install
```

### Running the Development Server
```bash
npm start
```
The app will be available at `http://localhost:3000`.

## Code Quality Standards

### Linting
All JavaScript code must pass ESLint with **zero errors and zero warnings**:
```bash
npm run lint        # Check for issues
npm run lint:fix    # Auto-fix issues
```

### Testing
All changes must pass the full test suite with **100% code coverage**:
```bash
npm test            # Run all tests with coverage
npm run test:unit   # Run unit tests only
npm run test:integration  # Run API integration tests
```

### Code Style
- Use `'use strict';` at the top of all Node.js modules.
- All functions must have JSDoc annotations with `@param` and `@returns` tags.
- All dynamic DOM content must be escaped using `escapeHtml()` to prevent XSS.
- Use `const` by default; use `let` only when reassignment is necessary.
- Avoid `var` declarations entirely.

## Pull Request Process

1. Create a feature branch from `main`.
2. Ensure all tests pass: `npm test`.
3. Ensure linting passes: `npm run lint`.
4. Build the production bundle: `npm run build`.
5. Update `README.md` if your changes affect usage or architecture.
6. Submit a pull request with a clear description of changes.

## Architecture Overview

- **Frontend**: Single-page application (`index.html` + `js/app.js`) with CSS custom properties.
- **Backend**: Express.js server (`server.js`) with Gemini AI integration.
- **Logic**: Pure function module (`js/logic.js`) — fully unit-tested, zero side effects.
- **Data**: Static mock layer (`js/data.js`) — replaced by live API in production.

## Reporting Issues

Use GitHub Issues to report bugs or request features. Include:
- Steps to reproduce
- Expected vs. actual behavior
- Node.js version and OS
