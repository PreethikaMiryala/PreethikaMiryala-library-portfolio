/**
 * Optional, synthesised sound effects (no audio files). Everything starts
 * muted; the browser also requires a user gesture before audio can play.
 */
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let muted = true;

export function setSoundMuted(m: boolean) {
  muted = m;
  if (!m) ensure();
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const len = ctx.sampleRate * 0.6;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  loadPop(ctx);
  return ctx;
}

/** The pop sample, decoded once. Null until it has loaded (or if it fails). */
let popBuffer: AudioBuffer | null = null;
let popLoading = false;

function loadPop(c: AudioContext) {
  if (popLoading || popBuffer) return;
  popLoading = true;
  fetch('/media/sfx/pop.mp3')
    .then((r) => r.arrayBuffer())
    .then((b) => c.decodeAudioData(b))
    .then((buf) => {
      popBuffer = buf;
    })
    .catch(() => {
      popLoading = false;
    });
}

/** Pop sound for picking a book off the shelf and putting it back. Falls back to a synthesised knock. */
export function playThud() {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  if (popBuffer) {
    const src = c.createBufferSource();
    const gain = c.createGain();
    src.buffer = popBuffer;
    gain.gain.value = 0.8;
    src.connect(gain).connect(c.destination);
    src.start();
    return;
  }
  loadPop(c);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(60, c.currentTime + 0.18);
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.35, c.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.25);
  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + 0.3);
}

/** Paper rustle for page turns. */
export function playPageTurn() {
  if (muted) return;
  const c = ensure();
  if (!c || !noise) return;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  src.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = 2600;
  filter.Q.value = 0.7;
  gain.gain.value = 0.22;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start();
}

/** Soft tick for hover and focus. */
export function playTick() {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.05);
  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + 0.06);
}
