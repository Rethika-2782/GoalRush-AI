'use strict';



function fmt(n) {
  if (typeof n !== 'number') return '0';
  return n.toLocaleString('en-US');
}


function fmtTime(sec) {
  if (typeof sec !== 'number' || sec <= 0) return 'Expired';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}


function calculateXpPercent(xp, nextLevelXp) {
  if (typeof xp !== 'number' || typeof nextLevelXp !== 'number') return 0;
  if (nextLevelXp <= 0 || xp < 0) return 0;
  return Math.min(100, Math.max(0, Math.round((xp / nextLevelXp) * 100)));
}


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


function isValidFeedback(score, comment) {
  if (typeof score !== 'number' || score < 1 || score > 5) return false;
  if (typeof comment !== 'string' || comment.length < 5 || comment.length > 500) return false;
  return true;
}


function filterMissions(missions, category) {
  if (!Array.isArray(missions)) return [];
  if (!category || category === 'all') return missions;
  return missions.filter(m => m.cat === category);
}


function filterRewards(rewards, category) {
  if (!Array.isArray(rewards)) return [];
  if (!category || category === 'all') return rewards;
  return rewards.filter(r => r.cat === category);
}


function calculateNewBalance(balance, price) {
  if (typeof balance !== 'number' || typeof price !== 'number') return null;
  if (balance < 0 || price < 0 || balance < price) return null;
  return balance - price;
}


function calculateMatchStatsPercent(home, away) {
  const h = parseFloat(home) || 0;
  const a = parseFloat(away) || 0;
  const total = h + a;
  if (total === 0) return { home: 50, away: 50 };
  const hp = Math.round((h / total) * 100);
  return { home: hp, away: 100 - hp };
}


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