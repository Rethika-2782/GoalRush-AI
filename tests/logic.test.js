/**
 * @jest-environment jsdom
 */
'use strict';
/**
 * GoalRush AI — Logic Module Test Suite
 * Runs with Jest. Covers all exported Logic helpers with edge-case and boundary tests.
 */

const Logic = require('../js/logic');

describe('GoalRush AI — Logic Module Tests', () => {

  /* ═══════════════════════════════════════════
     1. fmt — Number formatting
     ═══════════════════════════════════════════ */
  describe('fmt', () => {
    test('formats a large integer with commas', () => {
      expect(Logic.fmt(12540)).toBe('12,540');
      expect(Logic.fmt(1000000)).toBe('1,000,000');
    });
    test('formats zero', () => {
      expect(Logic.fmt(0)).toBe('0');
    });
    test('returns "0" for non-number inputs', () => {
      expect(Logic.fmt(null)).toBe('0');
      expect(Logic.fmt(undefined)).toBe('0');
      expect(Logic.fmt('12540')).toBe('0');
      expect(Logic.fmt([])).toBe('0');
    });
  });

  /* ═══════════════════════════════════════════
     2. fmtTime — Time formatting
     ═══════════════════════════════════════════ */
  describe('fmtTime', () => {
    test('returns "Expired" for zero', () => {
      expect(Logic.fmtTime(0)).toBe('Expired');
    });
    test('returns "Expired" for negative values', () => {
      expect(Logic.fmtTime(-10)).toBe('Expired');
      expect(Logic.fmtTime(-9999)).toBe('Expired');
    });
    test('formats hours and minutes for ≥ 1 hour', () => {
      expect(Logic.fmtTime(3600)).toBe('1h 0m left');
      expect(Logic.fmtTime(5400)).toBe('1h 30m left');
      expect(Logic.fmtTime(7200)).toBe('2h 0m left');
    });
    test('formats minutes only for < 1 hour', () => {
      expect(Logic.fmtTime(1800)).toBe('30m left');
      expect(Logic.fmtTime(60)).toBe('1m left');
      expect(Logic.fmtTime(45)).toBe('0m left');
    });
    test('returns "Expired" for non-number inputs', () => {
      expect(Logic.fmtTime(null)).toBe('Expired');
      expect(Logic.fmtTime('1800')).toBe('Expired');
      expect(Logic.fmtTime(undefined)).toBe('Expired');
    });
  });

  /* ═══════════════════════════════════════════
     3. calculateXpPercent
     ═══════════════════════════════════════════ */
  describe('calculateXpPercent', () => {
    test('calculates correct percentage', () => {
      expect(Logic.calculateXpPercent(50, 100)).toBe(50);
      expect(Logic.calculateXpPercent(25, 75)).toBe(33);
    });
    test('returns 0 for invalid or zero nextLevelXp', () => {
      expect(Logic.calculateXpPercent('50', 100)).toBe(0);
      expect(Logic.calculateXpPercent(50, 0)).toBe(0);
      expect(Logic.calculateXpPercent(-10, 100)).toBe(0);
    });
    test('caps at 100% when xp exceeds nextLevelXp', () => {
      expect(Logic.calculateXpPercent(120, 100)).toBe(100);
      expect(Logic.calculateXpPercent(9999, 100)).toBe(100);
    });
    test('returns 0 when both values are non-numbers', () => {
      expect(Logic.calculateXpPercent(null, null)).toBe(0);
    });
  });

  /* ═══════════════════════════════════════════
     4. isValidMission — Schema validation
     ═══════════════════════════════════════════ */
  describe('isValidMission', () => {
    const base = {
      id: 'm1', title: 'Recycle bottle', cat: 'eco',
      difficulty: 'Easy', xp: 50, gc: 25,
      status: 'available', timeLeft: 1800, ai: 'Help keep section clean.',
    };

    test('accepts a fully valid mission', () => {
      expect(Logic.isValidMission(base)).toBe(true);
    });
    test('accepts all valid statuses', () => {
      expect(Logic.isValidMission({ ...base, status: 'active' })).toBe(true);
      expect(Logic.isValidMission({ ...base, status: 'completed' })).toBe(true);
    });
    test('accepts all valid categories', () => {
      ['eco', 'crowd', 'fan', 'sponsor'].forEach(cat => {
        expect(Logic.isValidMission({ ...base, cat })).toBe(true);
      });
    });
    test('accepts all valid difficulties', () => {
      ['Easy', 'Medium', 'Hard'].forEach(difficulty => {
        expect(Logic.isValidMission({ ...base, difficulty })).toBe(true);
      });
    });
    test('rejects null and non-object', () => {
      expect(Logic.isValidMission(null)).toBe(false);
      expect(Logic.isValidMission('mission')).toBe(false);
      expect(Logic.isValidMission(42)).toBe(false);
    });
    test('rejects objects missing required keys', () => {
      const noXp = { ...base }; delete noXp.xp;
      expect(Logic.isValidMission(noXp)).toBe(false);
      const noTitle = { ...base }; delete noTitle.title;
      expect(Logic.isValidMission(noTitle)).toBe(false);
    });
    test('rejects invalid category', () => {
      expect(Logic.isValidMission({ ...base, cat: 'invalid' })).toBe(false);
      expect(Logic.isValidMission({ ...base, cat: '' })).toBe(false);
    });
    test('rejects invalid difficulty', () => {
      expect(Logic.isValidMission({ ...base, difficulty: 'SuperHard' })).toBe(false);
    });
    test('rejects invalid status', () => {
      expect(Logic.isValidMission({ ...base, status: 'unknown' })).toBe(false);
    });
    test('rejects negative xp or gc', () => {
      expect(Logic.isValidMission({ ...base, xp: -1 })).toBe(false);
      expect(Logic.isValidMission({ ...base, gc: -5 })).toBe(false);
    });
    test('rejects non-numeric xp or gc', () => {
      expect(Logic.isValidMission({ ...base, xp: '50' })).toBe(false);
      expect(Logic.isValidMission({ ...base, gc: null })).toBe(false);
    });
    test('rejects empty title', () => {
      expect(Logic.isValidMission({ ...base, title: '   ' })).toBe(false);
      expect(Logic.isValidMission({ ...base, title: '' })).toBe(false);
    });
    test('rejects non-numeric timeLeft', () => {
      expect(Logic.isValidMission({ ...base, timeLeft: '3600' })).toBe(false);
      expect(Logic.isValidMission({ ...base, timeLeft: null })).toBe(false);
    });
  });

  /* ═══════════════════════════════════════════
     5. isValidFeedback
     ═══════════════════════════════════════════ */
  describe('isValidFeedback', () => {
    test('accepts valid score and comment', () => {
      expect(Logic.isValidFeedback(5, 'Perfect match experience!')).toBe(true);
      expect(Logic.isValidFeedback(1, 'Could be better.')).toBe(true);
    });
    test('rejects scores out of 1–5 range', () => {
      expect(Logic.isValidFeedback(0, 'Nice!')).toBe(false);
      expect(Logic.isValidFeedback(6, 'Nice!')).toBe(false);
    });
    test('rejects comment too short (< 5 chars)', () => {
      expect(Logic.isValidFeedback(3, 'Ok')).toBe(false);
    });
    test('rejects comment too long (> 500 chars)', () => {
      expect(Logic.isValidFeedback(3, 'x'.repeat(501))).toBe(false);
    });
    test('rejects non-string comment', () => {
      expect(Logic.isValidFeedback(3, null)).toBe(false);
      expect(Logic.isValidFeedback(3, 42)).toBe(false);
    });
  });

  /* ═══════════════════════════════════════════
     6. filterMissions
     ═══════════════════════════════════════════ */
  describe('filterMissions', () => {
    const list = [
      { id: 1, cat: 'eco' },
      { id: 2, cat: 'crowd' },
      { id: 3, cat: 'eco' },
    ];
    test('filters by category', () => {
      expect(Logic.filterMissions(list, 'eco')).toHaveLength(2);
      expect(Logic.filterMissions(list, 'crowd')).toHaveLength(1);
    });
    test('returns all items for "all"', () => {
      expect(Logic.filterMissions(list, 'all')).toHaveLength(3);
    });
    test('returns all items when category is falsy', () => {
      expect(Logic.filterMissions(list, '')).toHaveLength(3);
      expect(Logic.filterMissions(list, null)).toHaveLength(3);
    });
    test('returns empty array for non-array input', () => {
      expect(Logic.filterMissions(null, 'eco')).toEqual([]);
      expect(Logic.filterMissions(undefined, 'eco')).toEqual([]);
    });
    test('returns empty array for unknown category', () => {
      expect(Logic.filterMissions(list, 'sponsor')).toHaveLength(0);
    });
  });

  /* ═══════════════════════════════════════════
     7. filterRewards
     ═══════════════════════════════════════════ */
  describe('filterRewards', () => {
    const list = [
      { id: 1, cat: 'food' },
      { id: 2, cat: 'merch' },
      { id: 3, cat: 'food' },
    ];
    test('filters by category', () => {
      expect(Logic.filterRewards(list, 'food')).toHaveLength(2);
      expect(Logic.filterRewards(list, 'merch')).toHaveLength(1);
    });
    test('returns all for "all"', () => {
      expect(Logic.filterRewards(list, 'all')).toHaveLength(3);
    });
    test('returns empty for non-array input', () => {
      expect(Logic.filterRewards(null, 'food')).toEqual([]);
    });
  });

  /* ═══════════════════════════════════════════
     8. calculateNewBalance
     ═══════════════════════════════════════════ */
  describe('calculateNewBalance', () => {
    test('deducts price from balance', () => {
      expect(Logic.calculateNewBalance(1000, 300)).toBe(700);
      expect(Logic.calculateNewBalance(150, 150)).toBe(0);
    });
    test('returns null when balance is insufficient', () => {
      expect(Logic.calculateNewBalance(100, 150)).toBeNull();
      expect(Logic.calculateNewBalance(0, 1)).toBeNull();
    });
    test('returns null for invalid inputs', () => {
      expect(Logic.calculateNewBalance('100', 50)).toBeNull();
      expect(Logic.calculateNewBalance(100, '50')).toBeNull();
      expect(Logic.calculateNewBalance(-50, 20)).toBeNull();
      expect(Logic.calculateNewBalance(100, -10)).toBeNull();
    });
  });

  /* ═══════════════════════════════════════════
     9. calculateMatchStatsPercent
     ═══════════════════════════════════════════ */
  describe('calculateMatchStatsPercent', () => {
    test('returns 50/50 for total zero', () => {
      expect(Logic.calculateMatchStatsPercent(0, 0)).toEqual({ home: 50, away: 50 });
    });
    test('calculates correct percentages', () => {
      expect(Logic.calculateMatchStatsPercent(15, 5)).toEqual({ home: 75, away: 25 });
      expect(Logic.calculateMatchStatsPercent(10, 20)).toEqual({ home: 33, away: 67 });
    });
    test('handles equal values', () => {
      expect(Logic.calculateMatchStatsPercent(10, 10)).toEqual({ home: 50, away: 50 });
    });
    test('rounds to integers that sum to 100', () => {
      const result = Logic.calculateMatchStatsPercent(1, 2);
      expect(result.home + result.away).toBe(100);
    });
  });

  /* ═══════════════════════════════════════════
     10. parseCountdown
     ═══════════════════════════════════════════ */
  describe('parseCountdown', () => {
    test('formats countdown for a future target', () => {
      const now = 1000000000000;
      const target = now + 1000 * 60 * 42; // 42 minutes ahead
      const result = Logic.parseCountdown(target, now);
      expect(result.h).toBe('00');
      expect(result.m).toBe('42');
      expect(result.s).toBe('00');
      expect(result.formatted).toBe('00:42:00');
    });
    test('returns 00:00:00 for target in the past', () => {
      const now = 1000000000000;
      const result = Logic.parseCountdown(now - 10000, now);
      expect(result.formatted).toBe('00:00:00');
    });
    test('correctly formats hours, minutes, seconds', () => {
      const now = 0;
      const target = 1000 * (3600 + 60 + 1); // 1h 1m 1s
      const result = Logic.parseCountdown(target, now);
      expect(result.h).toBe('01');
      expect(result.m).toBe('01');
      expect(result.s).toBe('01');
    });
  });

  /* ═══════════════════════════════════════════
     11. rankLabel
     ═══════════════════════════════════════════ */
  describe('rankLabel', () => {
    test('returns medal emoji for top 3', () => {
      expect(Logic.rankLabel(1)).toBe('🥇');
      expect(Logic.rankLabel(2)).toBe('🥈');
      expect(Logic.rankLabel(3)).toBe('🥉');
    });
    test('returns "#N" for ranks outside top 3', () => {
      expect(Logic.rankLabel(4)).toBe('#4');
      expect(Logic.rankLabel(100)).toBe('#100');
    });
  });

});
