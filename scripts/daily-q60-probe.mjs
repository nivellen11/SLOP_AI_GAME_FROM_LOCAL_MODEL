import { recordDailyResult, sanitizeDailyRecord } from '../src/game/daily.js';

const show = (label, rec) => console.log(label, JSON.stringify(rec));

// 1. Future-dated previous record (clock set back after playing "tomorrow").
const future = recordDailyResult(null, '2027-01-02', 900, 20);
show('play 2027-01-02:', future);
show('then play 2027-01-01 (clock back):', recordDailyResult(future, '2027-01-01', 100, 3));

// 2. Previous date valid but streak 0 (hand-edited / damaged-but-parseable).
show('streak-0 prev, next day:', recordDailyResult({ version: 1, date: '2026-12-30', bestScore: 50, bestWave: 3, streak: 0 }, '2026-12-31', 60, 4));

// 3. Month boundary consecutive.
let m = recordDailyResult(null, '2026-12-31', 100, 3);
show('Dec 31 -> Jan 1:', recordDailyResult(m, '2027-01-01', 100, 3));

// 4. Same-day after a gap day (best from gap day, streak reset).
let g = recordDailyResult(null, '2026-12-30', 500, 12);
g = recordDailyResult(g, '2027-01-02', 40, 2);
show('gap day then same day:', recordDailyResult(g, '2027-01-02', 90, 5));

// 5. sanitize: future date survives (it is a real calendar date).
show('sanitize future:', sanitizeDailyRecord({ version: 1, date: '2999-01-01', bestScore: 10, bestWave: 2, streak: 7 }));
