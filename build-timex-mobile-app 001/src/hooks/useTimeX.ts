import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Preset, Settings, SoundId, TimerGroup, TimerItem } from "../types";
import { TimeXDB } from "../lib/storage";
import { seedGroups, seedPresets } from "../lib/seed";
import { computeRemaining, todayKey, uid } from "../lib/time";
import { fireTimerNotification, vibrate } from "../lib/notify";
import { playAlarm } from "../lib/sounds";

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  vibration: true,
  notificationsEnabled: true,
  autoRemoveCompleted: false,
  keepAwake: false,
  soundId: "classic",
  volume: 0.9,
};

export interface CompletedEvent {
  timer: TimerItem;
  finishedAt: number;
}

export function useTimeX() {
  // ---- persistent state (SQLite on native) ----
  const [timers, setTimers] = useState<TimerItem[]>(() => TimeXDB.loadTimers());
  const [groups, setGroups] = useState<TimerGroup[]>(() => {
    const g = TimeXDB.loadGroups();
    if (g.length > 0) return g;
    const seed = seedGroups();
    TimeXDB.saveGroups(seed);
    return seed;
  });
  const [presets, setPresets] = useState<Preset[]>(() => {
    const p = TimeXDB.loadPresets();
    if (p.length > 0) return p;
    const seed = seedPresets();
    TimeXDB.savePresets(seed);
    return seed;
  });
  const [settings, setSettingsState] = useState<Settings>(() =>
    TimeXDB.loadSettings(DEFAULT_SETTINGS)
  );
  const [isPremium, setIsPremiumState] = useState<boolean>(() => TimeXDB.loadPremium());
  const [stats, setStats] = useState(() => TimeXDB.loadStats());
  const [onboarded, setOnboarded] = useState(() => TimeXDB.loadOnboarded());

  // ---- ephemeral UI state ----
  const [now, setNow] = useState(() => Date.now());
  const [completedQueue, setCompletedQueue] = useState<CompletedEvent[]>([]);
  const [activeGroupFilter, setActiveGroupFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const firedRef = useRef<Set<string>>(new Set());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // ---- live ticker (render clock only — truth stays in timestamps) ----
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, []);

  // persist
  useEffect(() => TimeXDB.saveTimers(timers), [timers]);
  useEffect(() => TimeXDB.saveGroups(groups), [groups]);
  useEffect(() => TimeXDB.savePresets(presets), [presets]);
  useEffect(() => TimeXDB.saveSettings(settings), [settings]);
  useEffect(() => TimeXDB.saveStats(stats), [stats]);

  // ---- reconcile on visibility change / focus (sleep, terminate, reopen) ----
  useEffect(() => {
    const reconcile = () => setNow(Date.now());
    document.addEventListener("visibilitychange", reconcile);
    window.addEventListener("focus", reconcile);
    return () => {
      document.removeEventListener("visibilitychange", reconcile);
      window.removeEventListener("focus", reconcile);
    };
  }, []);

  // ---- completion engine: derive from timestamps, support simultaneous ----
  useEffect(() => {
    const due = timers.filter(
      (t) =>
        t.status === "running" &&
        t.endsAt != null &&
        t.endsAt - now <= 0 &&
        !firedRef.current.has(t.id + String(t.endsAt))
    );
    if (due.length === 0) return;

    due.forEach((t) => {
      if (t.endsAt) firedRef.current.add(t.id + String(t.endsAt));
    });

    setTimers((prev) =>
      prev.map((t) =>
        due.some((d) => d.id === t.id)
          ? { ...t, status: "completed", remainingMs: 0, endsAt: null, completedAt: Date.now(), updatedAt: Date.now(), runs: t.runs + 1 }
          : t
      )
    );

    // stats
    setStats((prev) => {
      const k = todayKey();
      const cur = prev[k] ?? { completed: 0, focusMs: 0 };
      const focusAdd = due.reduce((a, d) => a + d.totalMs, 0);
      return { ...prev, [k]: { completed: cur.completed + due.length, focusMs: cur.focusMs + focusAdd } };
    });

    // alarms: play once (longest sound), vibrate, notify each (handles multiples)
    const s = settingsRef.current;
    if (s.soundEnabled) {
      try {
        playAlarm(due[0].soundId ?? s.soundId, s.volume, 3);
      } catch { /* noop */ }
    }
    if (s.vibration) vibrate();
    if (s.notificationsEnabled) {
      due.forEach((d) =>
        fireTimerNotification(`⏰ ${d.name} — done`, `Timer finished just now · ${Math.round(d.totalMs / 60000) || 1} min focus`, `timex-${d.id}`)
      );
    }

    setCompletedQueue((q) => [...q, ...due.map((timer) => ({ timer, finishedAt: Date.now() }))]);

    // auto-remove if enabled (after queue shows, keep 1.2s)
    if (s.autoRemoveCompleted) {
      window.setTimeout(() => {
        setTimers((prev) => prev.filter((t) => !due.some((d) => d.id === t.id)));
      }, 4000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timers, now]);

  // ---- actions ----
  const createTimer = useCallback(
    (input: { name: string; totalMs: number; groupId: string | null; color: string; soundId: SoundId; autostart?: boolean }) => {
      const totalMs = Math.max(1000, Math.min(24 * 3600_000, input.totalMs));
      const autostart = input.autostart ?? true;
      const t = now;
      const timer: TimerItem = {
        id: uid("t"),
        name: input.name.trim() || "Untitled timer",
        totalMs,
        remainingMs: totalMs,
        endsAt: autostart ? t + totalMs : null,
        status: autostart ? "running" : "idle",
        groupId: input.groupId,
        color: input.color,
        soundId: input.soundId,
        createdAt: t,
        updatedAt: t,
        completedAt: null,
        runs: 0,
      };
      setTimers((p) => [timer, ...p]);
      return timer.id;
    },
    [now]
  );

  const startFromPreset = useCallback(
    (preset: Preset) => {
      const t = Date.now();
      const timer: TimerItem = {
        id: uid("t"),
        name: preset.name,
        totalMs: preset.durationMs,
        remainingMs: preset.durationMs,
        endsAt: t + preset.durationMs,
        status: "running",
        groupId: preset.groupId,
        color: preset.color,
        soundId: settingsRef.current.soundId,
        createdAt: t,
        updatedAt: t,
        completedAt: null,
        runs: 0,
      };
      setTimers((p) => [timer, ...p]);
      setPresets((p) => p.map((x) => (x.id === preset.id ? { ...x, uses: x.uses + 1 } : x)));
      return timer.id;
    },
    []
  );

  const pauseTimer = useCallback((id: string) => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) => {
        if (x.id !== id || x.status !== "running") return x;
        const rem = x.endsAt != null ? Math.max(0, x.endsAt - t) : x.remainingMs;
        return { ...x, status: "paused", remainingMs: rem, endsAt: null, updatedAt: t };
      })
    );
  }, []);

  const resumeTimer = useCallback((id: string) => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        if (x.status !== "paused" && x.status !== "idle" && x.status !== "completed") return x;
        const rem = x.status === "completed" ? x.totalMs : Math.max(1, x.remainingMs);
        return { ...x, status: "running", remainingMs: rem, endsAt: t + rem, updatedAt: t, completedAt: null };
      })
    );
  }, []);

  const restartTimer = useCallback((id: string) => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) =>
        x.id === id
          ? { ...x, status: "running", remainingMs: x.totalMs, endsAt: t + x.totalMs, updatedAt: t, completedAt: null }
          : x
      )
    );
  }, []);

  const extendTimer = useCallback((id: string, extraMs: number) => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        if (x.status === "running" && x.endsAt != null) {
          return { ...x, endsAt: x.endsAt + extraMs, totalMs: x.totalMs + extraMs, remainingMs: Math.max(0, x.endsAt - t) + extraMs, updatedAt: t };
        }
        return { ...x, remainingMs: x.remainingMs + extraMs, totalMs: x.totalMs + extraMs, updatedAt: t };
      })
    );
  }, []);

  const deleteTimer = useCallback((id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateTimer = useCallback((id: string, patch: Partial<Pick<TimerItem, "name" | "totalMs" | "groupId" | "color" | "soundId">>) => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        const next: TimerItem = { ...x, ...patch, updatedAt: t };
        if (patch.totalMs != null) {
          const total = Math.max(1000, patch.totalMs);
          next.totalMs = total;
          if (x.status === "running" && x.endsAt != null) {
            const elapsed = x.totalMs - Math.max(0, x.endsAt - t);
            const ratio = x.totalMs > 0 ? elapsed / x.totalMs : 0;
            const rem = Math.max(1000, Math.round(total * (1 - Math.min(1, Math.max(0, ratio)))));
            next.remainingMs = rem;
            next.endsAt = t + rem;
          } else {
            next.remainingMs = Math.min(total, x.remainingMs);
            if (x.status === "completed") {
              next.status = "paused";
              next.completedAt = null;
            }
          }
        }
        return next;
      })
    );
  }, []);

  const clearCompleted = useCallback(() => {
    setTimers((p) => p.filter((t) => t.status !== "completed"));
  }, []);

  const pauseAll = useCallback(() => {
    const t = Date.now();
    setTimers((prev) =>
      prev.map((x) => {
        if (x.status !== "running") return x;
        const rem = x.endsAt != null ? Math.max(0, x.endsAt - t) : x.remainingMs;
        return { ...x, status: "paused", remainingMs: rem, endsAt: null, updatedAt: t };
      })
    );
  }, []);

  const dismissCompleted = useCallback((id?: string) => {
    setCompletedQueue((q) => (id ? q.filter((e) => e.timer.id !== id) : []));
  }, []);

  // groups
  const createGroup = useCallback((name: string, color: string, icon: string) => {
    const g: TimerGroup = { id: uid("g"), name: name.trim() || "New group", color, icon, createdAt: Date.now() };
    setGroups((p) => [...p, g]);
    return g.id;
  }, []);
  const deleteGroup = useCallback((id: string) => {
    setGroups((p) => p.filter((g) => g.id !== id));
    setTimers((p) => p.map((t) => (t.groupId === id ? { ...t, groupId: null } : t)));
    setPresets((p) => p.map((x) => (x.groupId === id ? { ...x, groupId: null } : x)));
  }, []);
  const renameGroup = useCallback((id: string, name: string) => {
    setGroups((p) => p.map((g) => (g.id === id ? { ...g, name } : g)));
  }, []);

  // presets
  const createPreset = useCallback((p: Omit<Preset, "id" | "uses">) => {
    const preset: Preset = { ...p, id: uid("p"), uses: 0 };
    setPresets((prev) => [preset, ...prev]);
    return preset.id;
  }, []);
  const deletePreset = useCallback((id: string) => {
    setPresets((p) => p.filter((x) => x.id !== id));
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setSettingsState((s) => ({ ...s, ...patch }));
  }, []);

  const setPremium = useCallback((v: boolean) => {
    setIsPremiumState(v);
    TimeXDB.savePremium(v);
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    TimeXDB.saveOnboarded(true);
  }, []);

  // ---- derived ----
  const enriched = useMemo(
    () =>
      timers.map((t) => ({
        ...t,
        liveRemaining: computeRemaining(t.status, t.remainingMs, t.endsAt, now),
      })),
    [timers, now]
  );

  const active = useMemo(() => enriched.filter((t) => t.status === "running"), [enriched]);
  const paused = useMemo(() => enriched.filter((t) => t.status === "paused" || t.status === "idle"), [enriched]);
  const completed = useMemo(() => enriched.filter((t) => t.status === "completed"), [enriched]);

  const filtered = useMemo(() => {
    let list = enriched;
    if (activeGroupFilter) list = list.filter((t) => t.groupId === activeGroupFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q));
    }
    // running first, then paused, then completed, newest first within
    const rank = (s: string) => (s === "running" ? 0 : s === "paused" || s === "idle" ? 1 : 2);
    return [...list].sort((a, b) => rank(a.status) - rank(b.status) || b.updatedAt - a.updatedAt);
  }, [enriched, activeGroupFilter, query]);

  const today = stats[todayKey()] ?? { completed: 0, focusMs: 0 };

  return {
    now, timers: enriched, active, paused, completed, filtered,
    groups, presets, settings, isPremium, stats, today,
    completedQueue, activeGroupFilter, setActiveGroupFilter, query, setQuery,
    onboarded, completeOnboarding,
    createTimer, startFromPreset, pauseTimer, resumeTimer, restartTimer,
    extendTimer, deleteTimer, updateTimer, clearCompleted, pauseAll,
    dismissCompleted, createGroup, deleteGroup, renameGroup,
    createPreset, deletePreset, setSettings, setPremium,
  };
}

export type TimeXStore = ReturnType<typeof useTimeX>;
