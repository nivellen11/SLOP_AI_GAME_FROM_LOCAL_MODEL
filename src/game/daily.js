// Daily Lantern (roadmap L-003): one seeded run per UTC day, shared by
// every player who opens the game that day. Pure and DOM-free — main.js
// owns the localStorage read/write and the Date it passes in, so the seed
// and streak rules are testable with explicit dates (a stubbed clock).
// Daily runs use the plain startGame(seed) path: no meta bonuses, so the
// same seed is the same challenge for everyone (L-005 must keep it so).
export const DAILY_KEY = 'emberlight.daily.v1';
export const DAILY_VERSION = 1;

const DAY_MS = 86400000;
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// UTC 'YYYY-MM-DD' for a date: the day boundary is UTC, not local time,
// so two players in different time zones still share a daily.
export function dailyDateKey(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Deterministic FNV-1a hash of the UTC date key, masked to the same
// < 2^31 range the browser's random-seed runs use. Same date -> same
// seed on every call and every machine; the next UTC day hashes apart.
export function dailySeed(date = new Date()) {
  let hash = 0x811c9dc5;
  for (const ch of dailyDateKey(date)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) & 0x7fffffff;
}

// UTC midnight for a 'YYYY-MM-DD' key, or null for anything that is not
// a real calendar date (including overflow like 2026-02-31, which
// Date.UTC would silently roll into March).
function parseDateKey(key) {
  const match = DATE_KEY_PATTERN.exec(typeof key === 'string' ? key : '');
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const parsed = new Date(ms);
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    ? ms
    : null;
}

export function defaultDailyRecord() {
  return { version: DAILY_VERSION, date: null, bestScore: 0, bestWave: 0, streak: 0 };
}

// Coerce an untrusted stored value (JSON from localStorage) into a safe
// record: non-objects and bad dates fall back to a fresh record, and
// non-finite/negative counters clamp to 0, so a corrupt save can never
// crash the menu or inflate a streak.
export function sanitizeDailyRecord(record) {
  if (!record || typeof record !== 'object') return defaultDailyRecord();
  const cleanCount = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  return {
    version: DAILY_VERSION,
    date: parseDateKey(record.date) === null ? null : record.date,
    bestScore: cleanCount(record.bestScore),
    bestWave: cleanCount(record.bestWave),
    streak: cleanCount(record.streak),
  };
}

// Fold one finished daily run into the stored record (pure: returns a
// new record, never mutates the input). A same-day run only improves
// today's best — the streak increments once per day, on the first run
// that ends that day. Playing on the UTC day after the last recorded
// day extends the streak; a gap of two or more days restarts it at 1,
// and a new day's best starts from this run alone.
export function recordDailyResult(record, dateKey, score, wave) {
  const today = parseDateKey(dateKey);
  if (today === null) throw new TypeError(`Invalid daily date key: ${dateKey}`);
  const previous = sanitizeDailyRecord(record);
  const cleanScore = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
  const cleanWave = Number.isFinite(wave) ? Math.max(0, Math.floor(wave)) : 0;
  if (previous.date === dateKey) {
    return {
      ...previous,
      bestScore: Math.max(previous.bestScore, cleanScore),
      bestWave: Math.max(previous.bestWave, cleanWave),
    };
  }
  const previousDay = previous.date === null ? null : parseDateKey(previous.date);
  // A stored record dated after today (clock set back after playing, or a
  // hand-edited save) must not be clobbered by this run: preserve its
  // date/streak and only improve its best, so a clock-back never destroys
  // a legitimately better daily best or streak.
  if (previousDay !== null && previousDay > today) {
    return {
      ...previous,
      bestScore: Math.max(previous.bestScore, cleanScore),
      bestWave: Math.max(previous.bestWave, cleanWave),
    };
  }
  const streak = previousDay !== null && today - previousDay === DAY_MS ? previous.streak + 1 : 1;
  return { version: DAILY_VERSION, date: dateKey, bestScore: cleanScore, bestWave: cleanWave, streak };
}
