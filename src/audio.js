// Synthesized sound effects (Web Audio API). Silent when sound is off.
import { game } from "./core/state.js";

let audioCtx = null;

function ensureAudio() {
  if (!game.state.soundOn) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playLickSound(combo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Bouncy "mlem / slurp" sweep
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const baseFreq = 250 + Math.min(combo, 50) * 6;

  osc.type = "triangle";
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, now + 0.065);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.13);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

function playTone(freq, duration = 0.14, type = "sine", vol = 0.12, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playBuySound() {
  playTone(523.25, 0.09, "triangle", 0.12, 0);
  playTone(659.25, 0.12, "triangle", 0.12, 0.07);
}

export function playAchSound() {
  playTone(587.33, 0.1, "sine", 0.12, 0);
  playTone(783.99, 0.1, "sine", 0.12, 0.08);
  playTone(1046.5, 0.22, "sine", 0.14, 0.16);
}
