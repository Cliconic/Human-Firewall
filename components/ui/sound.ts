/**
 * Synthesized UI sounds (Web Audio API, no audio files): the landing arrival,
 * and answer feedback chimes used on the landing demo and in the Simulation Lab.
 * Every sound respects the "Sound effects" preference.
 *
 * Browsers only allow audio after a user gesture (or on sites the user already
 * engages with), so `playArrival` reports whether it actually played. Callers
 * offer a sound button as a fallback; a click on it is a gesture that unlocks audio.
 */

import { readPreferences } from "@/lib/storage/storage";

/** The user's "Sound effects" preference (on unless turned off). */
export function soundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return readPreferences().soundEffects !== false;
}

type AutoplayNavigator = Navigator & { getAutoplayPolicy?: (type: "audiocontext") => string };

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  return ctx;
}

/** True if the browser says it will refuse audio right now (when it can tell us). */
function knownBlocked(): boolean {
  const nav = navigator as AutoplayNavigator;
  const activated = navigator.userActivation?.hasBeenActive ?? false;
  if (activated || ctx?.state === "running") return false;
  if (nav.getAutoplayPolicy) return nav.getAutoplayPolicy("audiocontext") === "disallowed";
  return false;
}

async function ensureRunning(ac: AudioContext): Promise<boolean> {
  if (ac.state === "running") return true;
  try {
    // resume() never settles without a gesture in some browsers, so don't wait on it forever.
    await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 150))]);
  } catch {
    /* ignore */
  }
  // Re-read: resume() mutates state, which TypeScript's narrowing can't see.
  return (ac.state as AudioContextState) === "running";
}

function bellStrike(ac: AudioContext, out: AudioNode, freq: number, t: number, level: number) {
  // Inharmonic partials approximate a small struck bell.
  const partials: [ratio: number, gain: number, decay: number][] = [
    [1, 1, 1.8],
    [2.0, 0.32, 1.1],
    [2.76, 0.42, 0.9],
    [5.4, 0.18, 0.45],
    [8.93, 0.08, 0.25],
  ];
  for (const [ratio, gain, decay] of partials) {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq * ratio, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * level, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

/** Impact thump + bell chime. Resolves true if sound actually played. */
export async function playArrival(): Promise<boolean> {
  if (!soundEnabled() || knownBlocked()) return false;
  const ac = getContext();
  if (!ac || !(await ensureRunning(ac))) return false;

  const t = ac.currentTime + 0.01;
  const master = ac.createGain();
  master.gain.value = 0.3;
  master.connect(ac.destination);

  // Low thump: a fast downward pitch sweep.
  const thump = ac.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(160, t);
  thump.frequency.exponentialRampToValueAtTime(40, t + 0.2);
  const tg = ac.createGain();
  tg.gain.setValueAtTime(0.0001, t);
  tg.gain.exponentialRampToValueAtTime(0.9, t + 0.006);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  thump.connect(tg).connect(master);
  thump.start(t);
  thump.stop(t + 0.42);

  // Short filtered-noise transient for the "slam".
  const len = Math.floor(ac.sampleRate * 0.09);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  const noise = ac.createBufferSource();
  noise.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1400;
  bp.Q.value = 0.8;
  const ng = ac.createGain();
  ng.gain.value = 0.35;
  noise.connect(bp).connect(ng).connect(master);
  noise.start(t);

  // Bell: two quick strikes (D6, then G6), like a notification chime.
  bellStrike(ac, master, 1174.66, t + 0.03, 0.55);
  bellStrike(ac, master, 1567.98, t + 0.15, 0.4);
  return true;
}

/** Call from a click handler: unlocks audio for the page. */
export async function unlockAudio(): Promise<boolean> {
  const ac = getContext();
  return ac ? ensureRunning(ac) : false;
}

/**
 * Can sound start right now without a click? True when the visitor has already
 * interacted with the site (e.g. arrived via an in-site link) or the browser
 * trusts the site enough to allow autoplay. Probing may log a browser warning
 * when the answer is no; that's expected.
 */
export async function canAutoplay(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const nav = navigator as AutoplayNavigator;
  if (nav.getAutoplayPolicy && !navigator.userActivation?.hasBeenActive) {
    if (nav.getAutoplayPolicy("audiocontext") === "disallowed") return false;
  }
  const ac = getContext();
  return ac ? ensureRunning(ac) : false;
}

/** Bright two-note "cling" for a correct answer, with a soft shimmer on top. */
export async function playCorrect(): Promise<boolean> {
  if (!soundEnabled()) return false;
  const ac = getContext();
  if (!ac || !(await ensureRunning(ac))) return false;
  const t = ac.currentTime + 0.01;
  const master = ac.createGain();
  master.gain.value = 0.28;
  master.connect(ac.destination);
  bellStrike(ac, master, 1318.51, t, 0.5); // E6
  bellStrike(ac, master, 1975.53, t + 0.085, 0.55); // B6
  // Shimmer: a few quiet, very high partials that sparkle and fade quickly.
  [3951, 4699, 5274].forEach((f, i) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t + 0.1 + i * 0.03);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t + 0.1 + i * 0.03);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.11 + i * 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 + i * 0.03);
    o.connect(g).connect(master);
    o.start(t + 0.1 + i * 0.03);
    o.stop(t + 0.6 + i * 0.03);
  });
  return true;
}

/** Gentle, low two-note tone for a miss. Informative, never harsh. */
export async function playIncorrect(): Promise<boolean> {
  if (!soundEnabled()) return false;
  const ac = getContext();
  if (!ac || !(await ensureRunning(ac))) return false;
  const t = ac.currentTime + 0.01;
  const master = ac.createGain();
  master.gain.value = 0.2;
  master.connect(ac.destination);
  [
    [392, 0],
    [311.13, 0.13],
  ].forEach(([f, d]) => {
    const o = ac.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(f!, t + d!);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t + d!);
    g.gain.exponentialRampToValueAtTime(0.5, t + d! + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d! + 0.32);
    o.connect(g).connect(master);
    o.start(t + d!);
    o.stop(t + d! + 0.36);
  });
  return true;
}
