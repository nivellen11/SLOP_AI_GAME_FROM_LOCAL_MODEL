// Synthesized WebAudio effects — no audio assets, no network. The context is
// created lazily on the first user gesture (browser autoplay policy).
// Ambient drone: a low root + fifth, sustained through a quiet ambient gain
// into the master, so setMuted() (master gain 0) silences it for free —
// unlike one-shot cues, it bypasses play()/tone()'s muted checks, which is
// why unlock() must apply a pre-set mute to the master when creating it.
const AMBIENT_ROOT_HZ = 55; // A1
const AMBIENT_FIFTH_HZ = 82.41; // E2
const AMBIENT_GAIN = 0.06;
// Q28 cue priority: repetitive attack/kill cues are burst-limited so a
// dense frame cannot bury critical cues. Critical cues (damage, boss,
// enrage, low light, game over) always play and briefly quiet the
// repetitive family. Intervals are seconds on the AudioContext clock.
const REPETITIVE_MIN_INTERVAL = 0.09;
const CRITICAL_QUIET_WINDOW = 0.25;
const CRITICAL_EVENTS = new Set(['hurt', 'boss', 'enrage', 'lowcharge', 'gameover']);
const REPETITIVE_EVENTS = new Set([
  'pulse', 'echo', 'flare', 'spark', 'lash', 'lance', 'sunfall', 'tether',
  'sunshot', 'javelin', 'ring', 'cross', 'backdraft', 'flank', 'arc',
  'emberx', 'envelop', 'breaker', 'farfall', 'scour', 'tail', 'wake',
  'pincer', 'diamond', 'square', 'hex', 'octagon', 'shell', 'star',
  'rhombus', 'crescent', 'eclipse', 'diagonal', 'broadside', 'frame',
  'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon',
  'hexadecagon', 'dash', 'dashhit', 'spit', 'ember', 'kill',
  // Q62: split/steal/trail gain tones, so burst-limit them like the
  // other attack cues instead of firing per step/kill/thief contact.
  'split', 'steal', 'trail',
]);

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambient = null;
    this.lastRepetitiveAt = -Infinity;
    this.lastCriticalAt = -Infinity;
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.25;
    this.master.connect(this.ctx.destination);
    // A mute set before the first unlock (menu button, M key) has no
    // master gain to silence yet; apply it now or the drone leaks.
    this.setMuted(this.muted);
    this.startAmbient();
  }

  startAmbient() {
    if (this.ambient || !this.ctx || !this.master) return;
    const gain = this.ctx.createGain();
    gain.gain.value = AMBIENT_GAIN;
    gain.connect(this.master);
    const root = this.ctx.createOscillator();
    root.type = 'sine';
    root.frequency.setValueAtTime(AMBIENT_ROOT_HZ, this.ctx.currentTime);
    root.connect(gain);
    root.start();
    const fifth = this.ctx.createOscillator();
    fifth.type = 'triangle';
    fifth.frequency.setValueAtTime(AMBIENT_FIFTH_HZ, this.ctx.currentTime);
    fifth.connect(gain);
    fifth.start();
    this.ambient = { gain, oscillators: [root, fifth] };
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.25;
  }

  tone(freqStart, freqEnd, duration, type = 'sine', volume = 0.5, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  play(eventType, data = {}) {
    if (!this.ctx || this.muted) return;
    if (REPETITIVE_EVENTS.has(eventType)) {
      const now = this.ctx.currentTime;
      // Critical cues quiet the repetitive family, and repetitive cues
      // cannot fire faster than REPETITIVE_MIN_INTERVAL. A suppressed
      // cue does not move the throttle, so a burst cannot extend it.
      if (now - this.lastCriticalAt < CRITICAL_QUIET_WINDOW) return;
      if (now - this.lastRepetitiveAt < REPETITIVE_MIN_INTERVAL) return;
      this.lastRepetitiveAt = now;
    } else if (CRITICAL_EVENTS.has(eventType)) {
      this.lastCriticalAt = this.ctx.currentTime;
    }
    switch (eventType) {
      // 'start' and 'wave' are emitted by every run (startGame/startWave),
      // but had no case here and fell through silently — the only two
      // events with no cue. Both now sound like the other cues: a short
      // rising motif for the run opening, a soft sweep per new wave.
      case 'start': [262, 392].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.35, i * 0.09)); break;
      case 'wave': this.tone(300, 420, 0.15, 'sine', 0.3); break;
      // The whoosh alone sounds the same whether the pulse connected or
      // whiffed; doPulse() emits { hit }, so a connecting pulse layers a
      // low thud on the same instant — hit-or-miss readable by ear. The
      // thud deepens and loudens with the hit count (capped, so a
      // many-enemy pulse does not go inaudibly deep), so a crowd-clear
      // sounds heavier than a single hit.
      case 'pulse': {
        this.tone(420, 90, 0.22, 'sine', 0.6);
        if (data.hit > 0) {
          const hit = Math.max(1, Math.min(8, Math.floor(Number(data.hit) || 1)));
          this.tone(180 - 12 * hit, 64 - 4 * hit, 0.15, 'triangle',
            Math.round((0.35 + 0.05 * (hit - 1)) * 100) / 100);
          // A Glass Lantern crit (doPulse() emits { crit }) adds a bright
          // tick over the thud, so a doubled hit reads as a hit of its own.
          if (data.crit > 0) this.tone(1200, 800, 0.08, 'square', 0.2);
        }
        break;
      }
      case 'dash': this.tone(220, 660, 0.14, 'triangle', 0.3); break;
      // The dash-strike loop emits 'dashhit' per struck enemy (doDash()'s
      // 'dash' fires before any strike), so a connecting dash layers a
      // short high tick on the whoosh — distinct from both the rising
      // dash sweep and the pulse's low thud.
      case 'dashhit': this.tone(900, 250, 0.08, 'square', 0.3); break;
      // Q62: echo/flare/lash/spark were already in REPETITIVE_EVENTS but
      // had no case, and split/steal/trail were in neither set nor switch,
      // so all seven emitted events played silently. Distinct tones:
      // delayed bright tick for the delayed echo, falling sawtooth for
      // the flare cone, short snap for the lash, rising zap for the spark
      // chain, low pop for a splitter bursting, descending glint for a
      // thief snatch, soft hum for a trail burn.
      case 'echo': this.tone(1100, 550, 0.12, 'sine', 0.3, 0.05); break;
      case 'flare': this.tone(800, 300, 0.13, 'sawtooth', 0.25); break;
      case 'lash': this.tone(1400, 700, 0.09, 'square', 0.26); break;
      case 'spark': this.tone(1200, 1600, 0.1, 'square', 0.24); break;
      case 'split': this.tone(200, 80, 0.18, 'sawtooth', 0.35); break;
      case 'steal': this.tone(1000, 400, 0.14, 'triangle', 0.3); break;
      case 'trail': this.tone(300, 200, 0.12, 'sine', 0.22); break;
      case 'spit': this.tone(700, 320, 0.09, 'square', 0.22); break;
      case 'hurt': this.tone(160, 55, 0.25, 'sawtooth', 0.45); break;
      // Low light (main.js updateHUD() fires this once per downward
      // crossing of 25%): a descending double-beep, distinct from the
      // hurt sawtooth and the wave rise. The HUD .low class is the
      // equivalent visual cue, so muted play still reads it.
      case 'lowcharge':
        this.tone(520, 520, 0.09, 'square', 0.3);
        this.tone(390, 390, 0.09, 'square', 0.3, 0.12);
        break;
      // Ember Reprisal answers a landed hit, so its cue layers after the
      // hurt tone: a sharp high ping distinct from the pulse thud.
      case 'reprisal': this.tone(1250, 700, 0.12, 'triangle', 0.35); break;
      // Radiant Lance: a fast falling zap, distinct from the pulse thud
      // and the reprisal ping.
      case 'lance': this.tone(1600, 500, 0.14, 'square', 0.28); break;
      // Sunfall: a dropping boom, distinct from the lance zap and the
      // pulse thud.
      case 'sunfall': this.tone(320, 70, 0.2, 'sawtooth', 0.35); break;
      // Lantern Tether: a soft rising shimmer as the light draws enemies in.
      case 'tether': this.tone(420, 760, 0.16, 'sine', 0.3); break;
      // Sunshot: a single bright snap, distinct from the lance zap.
      case 'sunshot': this.tone(1900, 900, 0.1, 'square', 0.28); break;
      // Ember Javelin: a swift whoosh distinct from the sunshot snap.
      case 'javelin': this.tone(1400, 2400, 0.12, 'sine', 0.3); break;
      // Radiant Ring: a hollow expanding chime, distinct from the
      // javelin whoosh and the sunfall boom.
      case 'ring': this.tone(980, 520, 0.16, 'triangle', 0.3); break;
      // Ember Cross: a double clang, distinct from the ring chime.
      case 'cross': this.tone(1200, 700, 0.14, 'square', 0.28); break;
      // Backdraft: a low backward whoosh, distinct from the cross clang.
      case 'backdraft': this.tone(700, 180, 0.18, 'sawtooth', 0.3); break;
      // Ember Flank: a two-sided sideways sweep, distinct from the
      // backward backdraft whoosh.
      case 'flank': this.tone(520, 980, 0.15, 'sine', 0.3); break;
      // Ember Arc: a forward sweep, distinct from the sideways flank
      // sweep and the backward backdraft whoosh.
      case 'arc': this.tone(760, 1400, 0.14, 'triangle', 0.3); break;
      // Ember X: a crossed double-chime, distinct from the arc sweep.
      case 'emberx': this.tone(900, 1350, 0.12, 'square', 0.26, 0); this.tone(1350, 900, 0.12, 'square', 0.26, 0.07); break;
      // Ember Envelop: a wide closing ring, distinct from the X chime.
      case 'envelop': this.tone(500, 1000, 0.16, 'triangle', 0.3); break;
      // Lantern Breaker: a deep heavy thud, distinct from the envelop ring.
      case 'breaker': this.tone(240, 60, 0.2, 'sawtooth', 0.35); break;
      // Ember Farfall: a distant splash, a softer fall than the breaker thud.
      case 'farfall': this.tone(320, 90, 0.18, 'triangle', 0.32); break;
      // Ember Scour: a bright sweep, higher than the farfall splash.
      case 'scour': this.tone(420, 140, 0.16, 'triangle', 0.32); break;
      // Ember Tail: a low rearward swipe, distinct from the forward lance zap.
      case 'tail': this.tone(300, 620, 0.14, 'square', 0.26); break;
      // Ember Wake: a broad rearward swell, distinct from the tail swipe.
      case 'wake': this.tone(260, 540, 0.18, 'triangle', 0.3); break;
      // Ember Pincer: a twin forward/rear snap, distinct from the wake swell.
      case 'pincer': this.tone(700, 260, 0.14, 'square', 0.26); break;
      // Ember Diamond: a four-cornered chime, distinct from the pincer snap.
      case 'diamond': this.tone(660, 990, 0.14, 'triangle', 0.28); break;
      // Ember Square: a square-set chime, lower than the diamond chime.
      case 'square': this.tone(520, 780, 0.14, 'triangle', 0.28); break;
      // Ember Hex: a six-sided chime, a step below the square's.
      case 'hex': this.tone(440, 660, 0.14, 'triangle', 0.28); break;
      // Ember Octagon: an eight-sided chime, a step below the hex's.
      case 'octagon': this.tone(392, 587, 0.14, 'triangle', 0.28); break;
      // Ember Shell: a thin-annulus chime, a step below the octagon's.
      case 'shell': this.tone(349, 523, 0.14, 'triangle', 0.28); break;
      // Ember Star: a six-spoke chime, a step below the shell's.
      case 'star': this.tone(311, 466, 0.14, 'triangle', 0.28); break;
      // Ember Rhombus: a Manhattan-ring chime, a step below the star's.
      case 'rhombus': this.tone(277, 415, 0.14, 'triangle', 0.28); break;
      // Ember Crescent: a forward-sector chime, a step below the rhombus's.
      case 'crescent': this.tone(247, 370, 0.14, 'triangle', 0.28); break;
      // Ember Eclipse: a rear-sector chime, a step below the crescent's.
      case 'eclipse': this.tone(233, 349, 0.14, 'triangle', 0.28); break;
      // Ember Diagonal: a diagonal-sector chime, a step below the eclipse's.
      case 'diagonal': this.tone(220, 330, 0.14, 'triangle', 0.28); break;
      // Ember Broadside: a perpendicular-sector chime, a step below the diagonal's.
      case 'broadside': this.tone(208, 311, 0.14, 'triangle', 0.28); break;
      // Ember Frame: a square-ring chime, a step below the broadside's.
      case 'frame': this.tone(196, 294, 0.14, 'triangle', 0.28); break;
      // Ember Hexring: a hexagonal-ring chime, a step below the frame's.
      case 'hexring': this.tone(185, 278, 0.14, 'triangle', 0.28); break;
      // Ember Octring: an octagonal-ring chime, a step below the hexring's.
      case 'octring': this.tone(175, 262, 0.14, 'triangle', 0.28); break;
      // Ember Decagon: a decagonal-ring chime, a step below the octring's.
      case 'decagon': this.tone(165, 247, 0.14, 'triangle', 0.28); break;
      // Ember Dodecagon: a dodecagonal-ring chime, a step below the decagon's.
      case 'dodecagon': this.tone(155, 233, 0.14, 'triangle', 0.28); break;
      // Ember Tetradecagon: a tetradecagonal-ring chime, a step below the dodecagon's.
      case 'tetradecagon': this.tone(147, 220, 0.14, 'triangle', 0.28); break;
      // Ember Hexadecagon: a hexadecagonal-ring chime, a step below the tetradecagon's.
      case 'hexadecagon': this.tone(139, 208, 0.14, 'triangle', 0.28); break;
      case 'ember': this.tone(880, 1320, 0.1, 'sine', 0.3); break;
      case 'kill': this.tone(300, 120, 0.12, 'square', 0.2); break;
      case 'explode': this.tone(120, 40, 0.35, 'sawtooth', 0.5); break;
      case 'waveclear':
        [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.16, 'sine', 0.35, i * 0.1));
        break;
      case 'boss': this.tone(110, 55, 0.7, 'sawtooth', 0.5); break;
      // Enrage (game.js emits 'enrage' once per boss): a shorter, higher
      // roar than the boss-arrival cue, so the speed/summon surge is
      // audible, not only visible as a red ring.
      case 'enrage': this.tone(160, 70, 0.5, 'sawtooth', 0.5); break;
      // A world event changes the whole wave's rules, so it gets its own
      // cue — a low falling sweep distinct from the wave rise and boss roar.
      case 'event': this.tone(180, 90, 0.4, 'sawtooth', 0.35); break;
      case 'boon': [440, 554, 659].forEach((f, i) => this.tone(f, f, 0.14, 'triangle', 0.35, i * 0.08)); break;
      // Q65: 'evolution' (3rd stack of Bright Pulse / Thorn Glow /
      // Echo Pulse) had a wave banner in main.js but no case here, so the
      // biggest build milestone of a run sounded like nothing. The Q62
      // probe sampled only 14 event types and missed it. A brighter
      // rising arpeggio than the boon cue, unthrottled like 'boon'
      // itself: evolutions are infrequent, so every one must sound.
      case 'evolution': [587, 740, 880].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.35, i * 0.08)); break;
      // main.js unlocks achievements outside the simulation event stream
      // and calls play() directly, so it still gets a cue: a bright
      // two-note chime, higher than the start motif.
      case 'achievement': [784, 1046].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.35, i * 0.09)); break;
      // A Hearth purchase (main.js, like 'achievement' outside the
      // simulation event stream): a warm three-note rise, distinct from
      // the achievement chime.
      case 'hearth': [392, 523, 659].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.35, i * 0.09)); break;
      case 'relic': [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.16, 'sine', 0.35, i * 0.08)); break;
      case 'gameover': [392, 330, 262, 196].forEach((f, i) => this.tone(f, f, 0.28, 'triangle', 0.35, i * 0.18)); break;
      default: break;
    }
  }
}
