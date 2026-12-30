// Hall of Records (roadmap L-006): the local top-runs table — finished
// runs ranked by score, then wave, then kills, capped at RECORDS_LIMIT.
// Pure and DOM-free, like daily.js/meta.js: main.js owns the
// localStorage read/write under RECORDS_KEY and the Date it stamps a
// run with, this module only derives the save shape, the ranking, and
// the one-line-per-entry rendering (score/wave/seed/date/build icons).
import { BOONS } from './boons.js';
import { RECORDS_LIMIT } from './constants.js';
import { MAX_SEED } from './seed.js';

export const RECORDS_KEY = 'emberlight.records.v1';
export const RECORDS_VERSION = 1;

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// A real calendar 'YYYY-MM-DD' key, or null for anything else (including
// overflow like 2026-02-31, which Date.UTC would silently roll forward).
function isValidDateKey(key) {
  if (typeof key !== 'string') return false;
  const match = DATE_KEY_PATTERN.exec(key);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

const cleanCount = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

// Coerce one untrusted entry into its stored shape, or null when a core
// field is unusable (score/wave/seed/date): such an entry cannot be
// ranked or displayed honestly, so sanitizeRecords() drops it rather
// than clamping it into a fake record. kills and boonCounts are
// decorative by comparison — bad values clamp/drop instead of killing
// an otherwise valid run.
function cleanEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!Number.isFinite(raw.score) || raw.score < 0) return null;
  if (!Number.isFinite(raw.wave) || raw.wave < 1) return null;
  if (!Number.isInteger(raw.seed) || raw.seed < 0 || raw.seed > MAX_SEED) return null;
  if (!isValidDateKey(raw.date)) return null;
  const boonCounts = {};
  if (raw.boonCounts && typeof raw.boonCounts === 'object' && !Array.isArray(raw.boonCounts)) {
    for (const boon of BOONS) {
      const count = Math.floor(raw.boonCounts[boon.id] ?? 0);
      if (count > 0) boonCounts[boon.id] = count;
    }
  }
  return {
    score: Math.floor(raw.score),
    wave: Math.floor(raw.wave),
    seed: raw.seed,
    kills: cleanCount(raw.kills),
    boonCounts,
    date: raw.date,
  };
}

// Rank: score first, then wave, then kills. Array#sort is stable, so
// entries equal on all three keep their insertion order — an earlier
// run stays ahead of a later identical one.
function rankEntries(entries) {
  return [...entries].sort((a, b) => b.score - a.score || b.wave - a.wave || b.kills - a.kills);
}

// Fresh table: no runs yet.
export function defaultRecords() {
  return { version: RECORDS_VERSION, entries: [] };
}

// Coerce an untrusted stored value into a safe table: non-objects and
// non-array entry lists fall back to an empty table, malformed entries
// are dropped individually, and what remains is ranked and capped — a
// corrupt or hand-edited save can never crash the game-over screen or
// inflate a rank.
export function sanitizeRecords(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !Array.isArray(raw.entries)) {
    return defaultRecords();
  }
  const entries = raw.entries.map(cleanEntry).filter(Boolean);
  return { version: RECORDS_VERSION, entries: rankEntries(entries).slice(0, RECORDS_LIMIT) };
}

// Fold one finished run into the stored table (pure: returns a new
// table, never mutates the input). An unusable entry leaves the
// sanitised existing table untouched.
export function addRecord(rawRecords, entry) {
  const cleaned = cleanEntry(entry);
  const previous = sanitizeRecords(rawRecords);
  if (cleaned === null) return previous;
  return {
    version: RECORDS_VERSION,
    entries: rankEntries([...previous.entries, cleaned]).slice(0, RECORDS_LIMIT),
  };
}

// Whether a run makes the table when inserted. A candidate ranks behind
// every stored entry that is strictly better on (score, wave, kills)
// and behind every entry tied on all three (stable insertion order), so
// it qualifies exactly when fewer than RECORDS_LIMIT stored entries
// rank at or above it.
export function qualifiesForRecords(rawRecords, entry) {
  const cleaned = cleanEntry(entry);
  if (cleaned === null) return false;
  const atOrAbove = sanitizeRecords(rawRecords).entries.filter((e) =>
    e.score > cleaned.score
    || (e.score === cleaned.score && e.wave > cleaned.wave)
    || (e.score === cleaned.score && e.wave === cleaned.wave && e.kills >= cleaned.kills));
  return atOrAbove.length < RECORDS_LIMIT;
}

// One table line: rank, score, wave, seed, date, and the build as boon
// icons in canonical BOONS order ("×N" for stacks) — the same order
// formatShareText() uses, so a record's build reads like its share line.
export function formatRecord(entry, rank) {
  const build = BOONS
    .map((boon) => ({ icon: boon.icon, count: Math.floor(entry.boonCounts?.[boon.id] ?? 0) }))
    .filter(({ count }) => count > 0)
    .map(({ icon, count }) => (count > 1 ? `${icon} ×${count}` : icon))
    .join(' ') || '—';
  return `#${rank} Score ${entry.score} · Wave ${entry.wave} · Seed ${entry.seed} · ${entry.date} · ${build}`;
}

// The whole table as one newline-joined string (an element's
// textContent with white-space: pre-line), or a placeholder when no
// run has finished yet.
export function formatRecords(rawRecords) {
  const { entries } = sanitizeRecords(rawRecords);
  if (entries.length === 0) return 'No runs recorded yet — finish a run to claim the first place.';
  return entries.map((entry, i) => formatRecord(entry, i + 1)).join('\n');
}
