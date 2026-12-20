// TimeXDB — persistent local storage layer.
// On native (Expo) this module is backed by expo-sqlite.
// On web it uses localStorage with the same table/row semantics,
// so the architecture ports 1:1 to SQLite without logic changes.

import type { Preset, Settings, TimerGroup, TimerItem } from "../types";

const K = {
  timers: "timex.db.timers.v1",
  groups: "timex.db.groups.v1",
  presets: "timex.db.presets.v1",
  settings: "timex.db.settings.v1",
  premium: "timex.db.premium.v1",
  stats: "timex.db.stats.v1",
  onboarded: "timex.db.onboarded.v1",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota — ignore, keep in-memory */
  }
}

export const TimeXDB = {
  loadTimers: (): TimerItem[] => read<TimerItem[]>(K.timers, []),
  saveTimers: (rows: TimerItem[]) => write(K.timers, rows),

  loadGroups: (): TimerGroup[] => read<TimerGroup[]>(K.groups, []),
  saveGroups: (rows: TimerGroup[]) => write(K.groups, rows),

  loadPresets: (): Preset[] => read<Preset[]>(K.presets, []),
  savePresets: (rows: Preset[]) => write(K.presets, rows),

  loadSettings: (fallback: Settings): Settings => ({
    ...fallback,
    ...read<Partial<Settings>>(K.settings, {}),
  }),
  saveSettings: (s: Settings) => write(K.settings, s),

  loadPremium: (): boolean => read<boolean>(K.premium, false),
  savePremium: (v: boolean) => write(K.premium, v),

  loadStats: (): Record<string, { completed: number; focusMs: number }> =>
    read(K.stats, {}),
  saveStats: (s: Record<string, { completed: number; focusMs: number }>) =>
    write(K.stats, s),

  loadOnboarded: (): boolean => read<boolean>(K.onboarded, false),
  saveOnboarded: (v: boolean) => write(K.onboarded, v),

  clearAll: () => {
    Object.values(K).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch { /* noop */ }
    });
  },

  // diagnostics for Settings > Storage
  byteSize(): number {
    let n = 0;
    Object.values(K).forEach((k) => {
      n += (localStorage.getItem(k) || "").length;
    });
    return n;
  },
};
