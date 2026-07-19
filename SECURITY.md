# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.0.x   | ✅ Active |

## Security Measures Implemented

GoalRush AI implements the following security controls:

### HTTP Security Headers
- **Helmet.js** middleware sets Content-Security-Policy, X-Frame-Options, HSTS, X-Content-Type-Options, X-XSS-Protection, and Cross-Origin-Resource-Policy headers.

### Rate Limiting
- **Global API limit**: 100 requests per IP per 15-minute window.
- **AI endpoint limit**: 50 requests per IP per 15-minute window.
- Returns `429 Too Many Requests` with a structured JSON error message when exceeded.

### Input Sanitization
- All user input passed to Gemini prompts is sanitized via `sanitize()`:
  - Strips control characters (`\x00-\x1F`, `\x7F`).
  - Caps input length at 300 characters.
- All dynamic DOM content is escaped using `escapeHtml()` to prevent Cross-Site Scripting (XSS).

### Payload Size Limits
- Request body size is capped at **10 KB** via `express.json({ limit: '10kb' })`.
- Payloads exceeding this limit receive a `413 Payload Too Large` response.

### AI Response Validation
- All Gemini API responses are validated against strict JSON schemas before being sent to the client.
- Invalid or malformed AI responses are caught and replaced with safe, rule-based fallback data.

### Secrets Management
- API keys are loaded from a `.env` file, which is excluded from version control via `.gitignore`.
- The application gracefully degrades to fallback mode if no API key is configured.

### Error Handling
- A global Express error handler catches all unhandled errors.
- Stack traces and internal details are never leaked to clients.
- Client-facing error messages are generic (`"Internal server error."`) for 500-level errors.

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do not** open a public GitHub issue.
2. Email the maintainer directly with a detailed description.
3. Include steps to reproduce, potential impact, and suggested fix if possible.

We aim to acknowledge reports within 48 hours and release patches within 7 days for critical vulnerabilities.
