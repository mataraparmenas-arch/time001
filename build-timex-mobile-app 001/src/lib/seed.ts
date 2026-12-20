import type { Preset, TimerGroup } from "../types";
import { uid } from "./time";

export function seedGroups(): TimerGroup[] {
  const now = Date.now();
  return [
    { id: "g_cook", name: "Cooking", color: "#FF7A1A", icon: "chef", createdAt: now },
    { id: "g_work", name: "Focus", color: "#8B7CFF", icon: "brief", createdAt: now },
    { id: "g_fit", name: "Workout", color: "#3EFFA2", icon: "fit", createdAt: now },
    { id: "g_mind", name: "Mind", color: "#38E1FF", icon: "mind", createdAt: now },
  ];
}

export function seedPresets(): Preset[] {
  return [
    { id: uid("p"), name: "Espresso Shot", durationMs: 25_000, groupId: "g_cook", color: "#FF7A1A", icon: "☕", uses: 128, builtIn: true },
    { id: uid("p"), name: "Pomodoro 25", durationMs: 25 * 60_000, groupId: "g_work", color: "#8B7CFF", icon: "🍅", uses: 342, builtIn: true },
    { id: uid("p"), name: "Deep Work 50", durationMs: 50 * 60_000, groupId: "g_work", color: "#8B7CFF", icon: "🧠", uses: 190, builtIn: true },
    { id: uid("p"), name: "Quick Break 5", durationMs: 5 * 60_000, groupId: "g_mind", color: "#38E1FF", icon: "🌿", uses: 276, builtIn: true },
    { id: uid("p"), name: "Boil Eggs", durationMs: 6 * 60_000 + 30_000, groupId: "g_cook", color: "#FFC93E", icon: "🥚", uses: 154, builtIn: true },
    { id: uid("p"), name: "HIIT Round", durationMs: 45_000, groupId: "g_fit", color: "#3EFFA2", icon: "⚡", uses: 98, builtIn: true },
    { id: uid("p"), name: "Meditation 10", durationMs: 10 * 60_000, groupId: "g_mind", color: "#38E1FF", icon: "🧘", uses: 211, builtIn: true },
    { id: uid("p"), name: "Power Nap 20", durationMs: 20 * 60_000, groupId: "g_mind", color: "#FF5C8A", icon: "😴", uses: 167, builtIn: true },
  ];
}

export const QUICK_ADDS = [
  { label: "+1m", ms: 60_000 },
  { label: "+5m", ms: 5 * 60_000 },
  { label: "+10m", ms: 10 * 60_000 },
  { label: "+25m", ms: 25 * 60_000 },
];
