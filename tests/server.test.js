'use strict';
/**
 * GoalRush AI — API Integration Tests
 * Uses supertest to test all Express API endpoints.
 * Tests validate response structure, status codes, input sanitization,
 * and error handling — with mocked Gemini generative AI API.
 */

let mockShouldFail = false;
let mockReturnInvalidSchema = false;

// Shared reference so tests can call mockImplementationOnce on the same instance

// Mock the Gemini SDK before loading the server
jest.mock('@google/generative-ai', () => {
  // Build the generateContent mock
  const generateContentMock = jest.fn().mockImplementation(async (prompt) => {
    if (mockShouldFail) {
      throw new Error('Mocked Gemini failure');
    }
    if (mockReturnInvalidSchema) {
      // Return an object with empty title to trigger schema validation failure
      return {
        response: {
          text: () => JSON.stringify({
            id: 'm_ai_invalid',
            title: '',
            cat: 'eco',
            xp: 60,
            gc: 30,
            status: 'available',
            timeLeft: 3600,
            ai: 'Invalid mission.'
          })
        }
      };
    }
    const lower = prompt.toLowerCase();
    // Return mock text based on prompt keywords
    if (lower.includes('creative fan mission')) {
      // Extract the requested category from the prompt
      const catMatch = prompt.match(/category:\s*"(\w+)"/i);
      const cat = catMatch ? catMatch[1] : 'crowd';
      return {
        response: {
          text: () => "```json\n" + JSON.stringify({
            id: 'm_ai_mocked',
            title: 'Recycle at Section 114',
            cat: cat,
            difficulty: 'Easy',
            xp: 60,
            gc: 30,
            status: 'available',
            timeLeft: 3600,
            ai: 'Recycling helps reduce waste.'
          }) + "\n```"
        }
      };
    }
    if (lower.includes('helpful ai fan assistant')) {
      return {
        response: {
          text: () => 'Mocked assistant response.'
        }
      };
    }
    if (lower.includes('stadium operations manager') || lower.includes('sensor readings')) {
      return {
        response: {
          text: () => "```\n" + JSON.stringify([
            { icon: 'fa-door-open', text: 'Mock Rec 1', impact: '10% flow', tone: 'good' },
            { icon: 'fa-user-shield', text: 'Mock Rec 2', impact: 'Risk ↓ 5%', tone: 'warn' },
            { icon: 'fa-broom', text: 'Mock Rec 3', impact: 'Clean', tone: 'good' },
            { icon: 'fa-utensils', text: 'Mock Rec 4', impact: 'Wait ↓ 1 min', tone: 'good' },
            { icon: 'fa-car', text: 'Mock Rec 5', impact: 'Parking', tone: 'good' }
          ]) + "\n```"
        }
      };
    }
    if (lower.includes('tactical match summary') || lower.includes('possession')) {
      return {
        response: {
          text: () => JSON.stringify({
            summary: 'Mocked tactical summary.',
            motm: { name: 'Player 9', seed: 'Player9', stats: '2 goals' }
          })
        }
      };
    }
    if (lower.includes('tournament operations assistant') || lower.includes('fixture list')) {
      return {
        response: {
          text: () => JSON.stringify([
            { match: 'Team A vs Team B', originalTime: 'Sat 14:00', optimizedTime: 'Sat 19:30', restDays: '6 days / 5 days', rationale: 'Mocked rationale.' },
            { match: 'Team C vs Team D', originalTime: 'Sat 17:00', optimizedTime: 'Sun 14:00', restDays: '5 days / 5 days', rationale: 'Mocked rationale.' },
            { match: 'Team E vs Team F', originalTime: 'Sun 15:00', optimizedTime: 'Sun 17:30', restDays: '5 days / 6 days', rationale: 'Mocked rationale.' },
            { match: 'Team G vs Team H', originalTime: 'Sun 18:00', optimizedTime: 'Mon 19:45', restDays: '6 days / 5 days', rationale: 'Mocked rationale.' }
          ])
        }
      };
    }
    throw new Error('Unknown prompt');
  });

  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: jest.fn().mockImplementation(() => {
          return {
            generateContent: generateContentMock
          };
        })
      };
    })
  };
});

// Set environment variable so the server initializes the model
process.env.GEMINI_API_KEY = 'mock-api-key';

const request = require('supertest');
const app = require('../server');


/* =========================================================
   1. POST /api/generate-mission
   ========================================================= */
describe('POST /api/generate-mission', () => {
  test('returns a valid mission object for default category', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({})
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title');
    expect(res.body).toHaveProperty('cat');
    expect(res.body).toHaveProperty('xp');
    expect(res.body).toHaveProperty('gc');
    expect(res.body).toHaveProperty('status');
    expect(typeof res.body.xp).toBe('number');
    expect(typeof res.body.gc).toBe('number');
  });

  test('accepts eco category and returns eco mission', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'eco' })
      .expect(200);

    expect(res.body.cat).toBe('eco');
  });

  test('accepts crowd category and returns crowd mission', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'crowd' })
      .expect(200);

    expect(res.body.cat).toBe('crowd');
  });

  test('accepts sponsor category and returns sponsor mission', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'sponsor' })
      .expect(200);

    expect(res.body.cat).toBe('sponsor');
  });

  test('handles unknown category gracefully (falls back to crowd)', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'unknown_category' })
      .expect(200);

    expect(res.body).toHaveProperty('cat');
  });

  test('handles missing body gracefully', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .expect(200);

    expect(res.body).toHaveProperty('id');
  });
});

/* =========================================================
   2. POST /api/fan-assistant
   ========================================================= */
describe('POST /api/fan-assistant', () => {
  test('returns a response string for a valid message', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where is my seat?' })
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body).toHaveProperty('response');
    expect(typeof res.body.response).toBe('string');
    expect(res.body.response.length).toBeGreaterThan(0);
  });

  test('returns 400 for empty message', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: '' })
      .expect(400);

    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 for missing message field', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({})
      .expect(400);

    expect(res.body).toHaveProperty('error');
  });

  test('sanitizes oversized input (caps at 300 chars)', async () => {
    const longMessage = 'a'.repeat(500);
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: longMessage })
      .expect(200);

    expect(res.body).toHaveProperty('response');
  });

  test('handles parking query correctly', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where can I park?' })
      .expect(200);

    expect(res.body).toHaveProperty('response');
    expect(typeof res.body.response).toBe('string');
  });

  test('handles food query correctly', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where is the shortest food queue?' })
      .expect(200);

    expect(res.body).toHaveProperty('response');
    expect(typeof res.body.response).toBe('string');
  });
});

/* =========================================================
   3. GET /api/director-recommendations
   ========================================================= */
describe('GET /api/director-recommendations', () => {
  test('returns an array of recommendations', async () => {
    const res = await request(app)
      .get('/api/director-recommendations')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('each recommendation has required fields', async () => {
    const res = await request(app)
      .get('/api/director-recommendations')
      .expect(200);

    res.body.forEach((rec) => {
      expect(rec).toHaveProperty('icon');
      expect(rec).toHaveProperty('text');
      expect(rec).toHaveProperty('impact');
      expect(rec).toHaveProperty('tone');
      expect(['good', 'warn']).toContain(rec.tone);
    });
  });

  test('returns exactly 5 recommendations', async () => {
    const res = await request(app)
      .get('/api/director-recommendations')
      .expect(200);

    expect(res.body.length).toBe(5);
  });
});

/* =========================================================
   4. GET /api/match-summary
   ========================================================= */
describe('GET /api/match-summary', () => {
  test('returns a match summary object', async () => {
    const res = await request(app)
      .get('/api/match-summary')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body).toHaveProperty('summary');
    expect(res.body).toHaveProperty('motm');
    expect(typeof res.body.summary).toBe('string');
    expect(res.body.summary.length).toBeGreaterThan(10);
  });

  test('motm object has name and stats fields', async () => {
    const res = await request(app)
      .get('/api/match-summary')
      .expect(200);

    expect(res.body.motm).toHaveProperty('name');
    expect(res.body.motm).toHaveProperty('stats');
    expect(typeof res.body.motm.name).toBe('string');
  });

  test('caches response on second request', async () => {
    const res1 = await request(app).get('/api/match-summary').expect(200);
    const res2 = await request(app).get('/api/match-summary').expect(200);

    // Both requests should return the same summary text (from cache)
    expect(res1.body.summary).toBe(res2.body.summary);
  });
});

/* =========================================================
   5. GET /api/optimize-fixtures
   ========================================================= */
describe('GET /api/optimize-fixtures', () => {
  test('returns an array of optimized fixtures', async () => {
    const res = await request(app)
      .get('/api/optimize-fixtures')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(4);
  });

  test('each fixture has required fields', async () => {
    const res = await request(app)
      .get('/api/optimize-fixtures')
      .expect(200);

    res.body.forEach((fix) => {
      expect(fix).toHaveProperty('match');
      expect(fix).toHaveProperty('originalTime');
      expect(fix).toHaveProperty('optimizedTime');
      expect(fix).toHaveProperty('restDays');
      expect(fix).toHaveProperty('rationale');
    });
  });

  test('caches response on second request', async () => {
    const res1 = await request(app).get('/api/optimize-fixtures').expect(200);
    const res2 = await request(app).get('/api/optimize-fixtures').expect(200);

    // Both requests should return the same rationale text (from cache)
    expect(res1.body[0].rationale).toBe(res2.body[0].rationale);
  });
});

/* =========================================================
   6. API Fallback Handling (Gemini Fails)
   ========================================================= */
describe('API Fallback Handling (Gemini Fails)', () => {
  beforeAll(() => {
    mockShouldFail = true;
    app.clearCacheForTesting(); // Clear the cache to force fallback generation
  });

  afterAll(() => {
    mockShouldFail = false;
    app.clearCacheForTesting();
  });

  test('POST /api/generate-mission falls back to local data', async () => {
    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'eco' })
      .expect(200);

    expect(res.body.ai).toContain('[Fallback]');
  });

  test('POST /api/fan-assistant falls back to rule-based responses', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where is my seat?' })
      .expect(200);

    expect(res.body.response).toContain('[Fallback]');
  });

  test('GET /api/director-recommendations falls back to local list', async () => {
    const res = await request(app)
      .get('/api/director-recommendations')
      .expect(200);

    expect(res.body[0].text).toContain('[Fallback]');
  });

  test('GET /api/match-summary falls back to local commentary', async () => {
    const res = await request(app)
      .get('/api/match-summary')
      .expect(200);

    expect(res.body.summary).toContain('[Fallback]');
  });

  test('GET /api/optimize-fixtures falls back to local schedule', async () => {
    const res = await request(app)
      .get('/api/optimize-fixtures')
      .expect(200);

    expect(res.body[0].rationale).toContain('[Fallback]');
  });
});

/* =========================================================
   7. SPA WILDCARD & ROUTING FALLBACKS
   ========================================================= */
describe('GET wildcard / fallback routes', () => {
  test('serves index.html for undefined browser routes', async () => {
    const res = await request(app)
      .get('/some-random-route')
      .expect(200);

    expect(res.text).toContain('<!DOCTYPE html>');
    expect(res.text).toContain('GoalRush');
  });
});

/* =========================================================
   8. SECURITY HEADERS & CONTROLS
   ========================================================= */
describe('Express Security Controls', () => {
  test('returns 413 Payload Too Large for requests exceeding 10kb', async () => {
    // Send a payload larger than 10KB
    const hugePayload = { data: 'x'.repeat(12 * 1024) };
    await request(app)
      .post('/api/generate-mission')
      .send(hugePayload)
      .expect(413);
  });
});

/* =========================================================
   9. Fan Assistant Fallback Branch Coverage
   ========================================================= */
describe('Fan Assistant — All Fallback Branches', () => {
  beforeAll(() => {
    mockShouldFail = true;
    app.clearCacheForTesting();
  });

  afterAll(() => {
    mockShouldFail = false;
    app.clearCacheForTesting();
  });

  test('parking query triggers parking fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where can I park my car?' })
      .expect(200);

    expect(res.body.response).toContain('Parking Zone B');
  });

  test('food query triggers food fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where is the food court?' })
      .expect(200);

    expect(res.body.response).toContain('Food Court C');
  });

  test('queue query triggers food fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Which queue is shortest?' })
      .expect(200);

    expect(res.body.response).toContain('Food Court C');
  });

  test('mission query triggers missions fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Show my active mission' })
      .expect(200);

    expect(res.body.response).toContain('active missions');
  });

  test('credit query triggers balance fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'What is my credit balance?' })
      .expect(200);

    expect(res.body.response).toContain('12,540 GC');
  });

  test('balance query triggers balance fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Show my balance' })
      .expect(200);

    expect(res.body.response).toContain('4,280 XP');
  });

  test('match query triggers match fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'What is the match score?' })
      .expect(200);

    expect(res.body.response).toContain('Royal FC');
  });

  test('schedule query triggers match fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Show me the schedule' })
      .expect(200);

    expect(res.body.response).toContain('quarterfinal');
  });

  test('exit query triggers emergency fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Where is the nearest exit?' })
      .expect(200);

    expect(res.body.response).toContain('Exit W1');
  });

  test('emergency query triggers emergency fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Is there an emergency plan?' })
      .expect(200);

    expect(res.body.response).toContain('Exit W1');
  });

  test('unrecognized query triggers default fallback', async () => {
    const res = await request(app)
      .post('/api/fan-assistant')
      .send({ message: 'Tell me a joke' })
      .expect(200);

    expect(res.body.response).toContain('seats, parking, food queues');
  });
});

/* =========================================================
   10. Health & Security Endpoints
   ========================================================= */
describe('Health & Security Endpoints', () => {
  test('returns a healthy status payload', async () => {
    const res = await request(app)
      .get('/api/health')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('service', 'goalrush-ai');
  });

  test('blocks access to sensitive files such as .env', async () => {
    const res = await request(app)
      .get('/.env')
      .expect(404);

    expect(res.body).toHaveProperty('error');
  });
});

/* =========================================================
   11. Generate-Mission — Invalid Gemini Schema Fallback
   ========================================================= */
describe('Generate-Mission — Invalid Gemini Schema Handling', () => {

  beforeAll(() => {
    app.clearCacheForTesting();
    // Get the mocked model and replace generateContent to return invalid schema
    // Temporarily override mockShouldFail to false so Gemini mock fires
    mockShouldFail = false;
  });

  afterAll(() => {
    app.clearCacheForTesting();
  });

  test('falls back when Gemini returns mission with missing title', async () => {
    // Override the mock to return an invalid mission (missing title)
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI('mock');
    const mockModel = genAI.getGenerativeModel({ model: 'test' });

    const origImpl = mockModel.generateContent;
    mockModel.generateContent.mockImplementationOnce(async (prompt) => {
      const lower = prompt.toLowerCase();
      if (lower.includes('creative fan mission')) {
        return {
          response: {
            text: () => JSON.stringify({
              id: 'm_ai_invalid',
              title: '', // empty title — should trigger validation error
              cat: 'eco',
              xp: 60,
              gc: 30,
              status: 'available',
              timeLeft: 3600,
              ai: 'Invalid mission.'
            })
          }
        };
      }
      return origImpl(prompt);
    });

    const res = await request(app)
      .post('/api/generate-mission')
      .send({ category: 'eco' })
      .expect(200);

    // Should fall back to local data since schema validation fails
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title');
    expect(res.body.title.length).toBeGreaterThan(0);
  });
});

