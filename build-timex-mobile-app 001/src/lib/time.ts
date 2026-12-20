// Timestamp-based time engine — the heart of TimeX accuracy.
// Never trusts intervals. Every render derives remaining = endsAt - Date.now().

export function msToHMS(ms: number) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { h, m, s, totalSec };
}

export function formatClock(ms: number, showHours = true): string {
  const { h, m, s } = msToHMS(ms);
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  if (!showHours || h === 0) return `${h > 0 ? h + ":" : ""}${mm}:${ss}`;
  return `${String(h).padStart(2, "0")}:${mm}:${ss}`;
}

export function formatLong(ms: number): string {
  const { h, m, s } = msToHMS(ms);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0 && s === 0) return `${m} min`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatShort(ms: number): string {
  const { h, m } = msToHMS(ms);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${Math.max(1, Math.ceil(ms / 1000))}s`;
}

export function computeRemaining(
  status: string,
  remainingMs: number,
  endsAt: number | null,
  now: number
): number {
  if (status === "running" && endsAt != null) {
    return Math.max(0, endsAt - now);
  }
  return Math.max(0, remainingMs);
}

export function progressOf(totalMs: number, remainingMs: number): number {
  if (totalMs <= 0) return 0;
  return Math.min(1, Math.max(0, 1 - remainingMs / totalMs));
}

export function uid(prefix = "tx"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  if (d < 60_000) return "just now";
  if (d < 3600_000) return `${Math.floor(d / 60_000)}m ago`;
  if (d < 86400_000) return `${Math.floor(d / 3600_000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
