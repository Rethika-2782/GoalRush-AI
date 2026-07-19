'use strict';
/**
 * @fileoverview GoalRush AI — Pure Logic Module
 * All functions here are pure (no side-effects) so they are fully
 * unit-testable with Jest without a browser or DOM dependency.
 * Exported as `window.Logic` in the browser and `module.exports` in Node.
 */

/**
 * Formats a number with locale-aware thousands separators.
 * @param {number} n - The number to format.
 * @returns {string} Formatted string, e.g. 12540 → "12,540". Returns "0" for non-numbers.
 */
function fmt(n) {
  if (typeof n !== 'number') return '0';
  return n.toLocaleString('en-US');
}

/**
 * Converts a remaining seconds value into a human-readable countdown string.
 * @param {number} sec - Remaining seconds.
 * @returns {string} e.g. 5400 → "1h 30m left", 300 → "5m left", 0 → "Expired".
 */
function fmtTime(sec) {
  if (typeof sec !== 'number' || sec <= 0) return 'Expired';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

/**
 * Calculates the XP progress percentage toward the next level.
 * Clamps the result between 0 and 100.
 * @param {number} xp - Current XP amount.
 * @param {number} nextLevelXp - XP required to reach the next level.
 * @returns {number} Integer percentage between 0 and 100.
 */
function calculateXpPercent(xp, nextLevelXp) {
  if (typeof xp !== 'number' || typeof nextLevelXp !== 'number') return 0;
  if (nextLevelXp <= 0 || xp < 0) return 0;
  return Math.min(100, Math.max(0, Math.round((xp / nextLevelXp) * 100)));
}

/**
 * Validates whether an object conforms to the GoalRush AI mission schema.
 * Used to guard against malformed responses from the Gen AI backend.
 * @param {Object} m - The mission object to validate.
 * @returns {boolean} True if the mission is valid, false otherwise.
 */
function isValidMission(m) {
  if (!m || typeof m !== 'object') return false;
  const required = ['id', 'title', 'cat', 'difficulty', 'xp', 'gc', 'status', 'timeLeft', 'ai'];
  for (const key of required) {
    if (!(key in m)) return false;
  }
  if (typeof m.xp !== 'number' || m.xp < 0) return false;
  if (typeof m.gc !== 'number' || m.gc < 0) return false;
  if (typeof m.timeLeft !== 'number') return false;
  if (typeof m.title !== 'string' || !m.title.trim()) return false;
  if (!['eco', 'crowd', 'fan', 'sponsor'].includes(m.cat)) return false;
  if (!['Easy', 'Medium', 'Hard'].includes(m.difficulty)) return false;
  if (!['available', 'active', 'completed'].includes(m.status)) return false;
  return true;
}

/**
 * Validates fan feedback form data.
 * @param {number} score - Rating from 1 to 5.
 * @param {string} comment - Feedback text (5–500 characters).
 * @returns {boolean} True if the feedback is valid, false otherwise.
 */
function isValidFeedback(score, comment) {
  if (typeof score !== 'number' || score < 1 || score > 5) return false;
  if (typeof comment !== 'string' || comment.length < 5 || comment.length > 500) return false;
  return true;
}

/**
 * Filters a list of missions by category.
 * @param {Array<Object>} missions - Full list of mission objects.
 * @param {string} category - Category to filter by, or "all" to return all.
 * @returns {Array<Object>} Filtered missions array.
 */
function filterMissions(missions, category) {
  if (!Array.isArray(missions)) return [];
  if (!category || category === 'all') return missions;
  return missions.filter(m => m.cat === category);
}

/**
 * Filters a list of rewards by category.
 * @param {Array<Object>} rewards - Full list of reward objects.
 * @param {string} category - Category to filter by, or "all" to return all.
 * @returns {Array<Object>} Filtered rewards array.
 */
function filterRewards(rewards, category) {
  if (!Array.isArray(rewards)) return [];
  if (!category || category === 'all') return rewards;
  return rewards.filter(r => r.cat === category);
}

/**
 * Calculates the resulting GoalCredits balance after a purchase.
 * Returns null when the balance is insufficient or inputs are invalid.
 * @param {number} balance - Current GoalCredits balance.
 * @param {number} price - Price of the item to redeem.
 * @returns {number|null} New balance, or null if the transaction is invalid.
 */
function calculateNewBalance(balance, price) {
  if (typeof balance !== 'number' || typeof price !== 'number') return null;
  if (balance < 0 || price < 0 || balance < price) return null;
  return balance - price;
}

/**
 * Calculates home/away percentage splits for a match stat bar.
 * Returns a 50/50 split for a total of zero to avoid division-by-zero.
 * @param {number} home - Home team statistic value.
 * @param {number} away - Away team statistic value.
 * @returns {{ home: number, away: number }} Integer percentages summing to 100.
 */
function calculateMatchStatsPercent(home, away) {
  const h = parseFloat(home) || 0;
  const a = parseFloat(away) || 0;
  const total = h + a;
  if (total === 0) return { home: 50, away: 50 };
  const hp = Math.round((h / total) * 100);
  return { home: hp, away: 100 - hp };
}

/**
 * Parses the difference between a target timestamp and current time
 * into a formatted countdown string and individual time components.
 * @param {number} targetTime - Future Unix timestamp in milliseconds.
 * @param {number} currentTime - Current Unix timestamp in milliseconds.
 * @returns {{ h: string, m: string, s: string, formatted: string }}
 */
function parseCountdown(targetTime, currentTime) {
  const diff = Math.max(0, targetTime - currentTime);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return {
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0'),
    formatted: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
  };
}

/**
 * Returns a human-readable rank label for leaderboard positions.
 * Top 3 get medal emojis; all others get a "#N" string.
 * @param {number} rank - 1-based rank position.
 * @returns {string} e.g. 1 → "🥇", 4 → "#4".
 */
function rankLabel(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}

/* ---------- Export ---------- */
const Logic = {
  fmt,
  fmtTime,
  calculateXpPercent,
  isValidMission,
  isValidFeedback,
  filterMissions,
  filterRewards,
  calculateNewBalance,
  calculateMatchStatsPercent,
  parseCountdown,
  rankLabel,
};

/* istanbul ignore next */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Logic;
}
/* istanbul ignore next */
if (typeof window !== 'undefined') {
  window.Logic = Logic;
}
