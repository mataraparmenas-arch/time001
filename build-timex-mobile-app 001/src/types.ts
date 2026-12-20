export type TimerStatus = "running" | "paused" | "idle" | "completed";

export interface TimerItem {
  id: string;
  name: string;
  totalMs: number;
  remainingMs: number;
  endsAt: number | null; // timestamp when running
  status: TimerStatus;
  groupId: string | null;
  color: string;
  soundId: SoundId;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  runs: number;
}

export interface TimerGroup {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: number;
}

export interface Preset {
  id: string;
  name: string;
  durationMs: number;
  groupId: string | null;
  color: string;
  icon: string;
  uses: number;
  builtIn?: boolean;
}

export type SoundId = "classic" | "chime" | "digital" | "urgent" | "soft";

export interface Settings {
  soundEnabled: boolean;
  vibration: boolean;
  notificationsEnabled: boolean;
  autoRemoveCompleted: boolean;
  keepAwake: boolean;
  soundId: SoundId;
  volume: number;
}

export type TabId = "timers" | "presets" | "groups" | "settings";

export const TIMER_COLORS = [
  "#D8FF3E",
  "#FF7A1A",
  "#8B7CFF",
  "#38E1FF",
  "#FF5C8A",
  "#3EFFA2",
  "#FFC93E",
  "#7DF9FF",
] as const;

export const GROUP_COLORS = [...TIMER_COLORS];

export const SOUND_LABELS: Record<SoundId, string> = {
  classic: "Classic Bell",
  chime: "Soft Chime",
  digital: "Digital Beep",
  urgent: "Urgent Alarm",
  soft: "Gentle Pulse",
};
