// Tiny WebAudio synth for Harvest Haven: no audio files, everything is generated.
// Original code, written for this entry.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur, vol, when = 0, freq = 1200) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol || 0.08;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  plant() { tone(300, 0.12, 'sine', 0.14, 0, 180); tone(520, 0.1, 'sine', 0.1, 0.06); },
  water() { noise(0.35, 0.1, 0, 900); tone(420, 0.2, 'sine', 0.05, 0, 240); },
  harvest() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.08); tone(784, 0.18, 'triangle', 0.12, 0.16); },
  coin() { tone(988, 0.1, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, 0.07); },
  weed() { noise(0.12, 0.1, 0, 2400); tone(220, 0.08, 'sawtooth', 0.05); },
  error() { tone(160, 0.18, 'square', 0.07, 0, 110); },
  season() { tone(392, 0.15, 'sine', 0.1); tone(523, 0.15, 'sine', 0.1, 0.12); tone(659, 0.25, 'sine', 0.1, 0.24); },
  refill() { noise(0.4, 0.09, 0, 600); tone(330, 0.25, 'sine', 0.06, 0.05, 520); },
  gameover() { tone(523, 0.2, 'triangle', 0.11); tone(392, 0.2, 'triangle', 0.11, 0.18); tone(330, 0.35, 'triangle', 0.11, 0.36); },
};
