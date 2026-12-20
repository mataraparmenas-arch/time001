// WebAudio alarm engine — mirrors expo-av alarm scheduling on native.
// Each sound is a synthesized sequence; no assets required, works offline.

import type { SoundId } from "../types";

let ctx: AudioContext | null = null;

function ac(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  c: AudioContext,
  freq: number,
  at: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.5,
  dest?: AudioNode
) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(dest ?? c.destination);
  o.start(at);
  o.stop(at + dur + 0.05);
}

export function previewSound(id: SoundId, volume = 0.8) {
  try {
    playAlarm(id, volume, 1);
  } catch { /* audio blocked */ }
}

// rounds = how many times the pattern repeats (alarm uses 3)
export function playAlarm(id: SoundId, volume = 0.9, rounds = 3) {
  const c = ac();
  const t0 = c.currentTime + 0.05;
  const v = Math.min(1, Math.max(0.05, volume));

  const seq: Array<{ f: number; d: number; gap: number; type: OscillatorType }> =
    id === "classic"
      ? [
          { f: 880, d: 0.45, gap: 0.12, type: "triangle" },
          { f: 880, d: 0.45, gap: 0.3, type: "triangle" },
        ]
      : id === "chime"
      ? [
          { f: 660, d: 0.5, gap: 0.15, type: "sine" },
          { f: 880, d: 0.7, gap: 0.35, type: "sine" },
        ]
      : id === "digital"
      ? [
          { f: 1200, d: 0.12, gap: 0.08, type: "square" },
          { f: 1200, d: 0.12, gap: 0.08, type: "square" },
          { f: 1200, d: 0.22, gap: 0.3, type: "square" },
        ]
      : id === "urgent"
      ? [
          { f: 620, d: 0.18, gap: 0.06, type: "sawtooth" },
          { f: 930, d: 0.18, gap: 0.06, type: "sawtooth" },
          { f: 620, d: 0.18, gap: 0.06, type: "sawtooth" },
          { f: 930, d: 0.28, gap: 0.3, type: "sawtooth" },
        ]
      : [
          { f: 520, d: 0.6, gap: 0.25, type: "sine" },
          { f: 392, d: 0.8, gap: 0.4, type: "sine" },
        ];

  let t = t0;
  for (let r = 0; r < rounds; r++) {
    for (const s of seq) {
      tone(c, s.f, t, s.d, s.type, s.type === "square" || s.type === "sawtooth" ? v * 0.32 : v * 0.6);
      // harmonic shimmer
      tone(c, s.f * 2, t, s.d * 0.6, "sine", v * 0.12);
      t += s.d + s.gap;
    }
    t += 0.25;
  }
}

export function tickSound() {
  try {
    const c = ac();
    tone(c, 1400, c.currentTime, 0.05, "sine", 0.08);
  } catch { /* noop */ }
}
