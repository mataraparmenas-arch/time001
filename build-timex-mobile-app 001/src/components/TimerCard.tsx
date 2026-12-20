import { Bell, Pause, Pencil, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { TimerGroup } from "../types";
import { formatClock } from "../lib/time";
import { TimerRing } from "./TimerRing";

export interface EnrichedTimer {
  id: string;
  name: string;
  totalMs: number;
  remainingMs: number;
  liveRemaining: number;
  endsAt: number | null;
  status: string;
  groupId: string | null;
  color: string;
  soundId: string;
}

export function TimerCard({
  timer,
  group,
  onPause,
  onResume,
  onRestart,
  onExtend,
  onEdit,
  onDelete,
}: {
  timer: EnrichedTimer;
  group?: TimerGroup;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExtend: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const running = timer.status === "running";
  const done = timer.status === "completed";
  const rem = timer.liveRemaining;
  const urgent = running && rem <= 60_000;

  return (
    <div
      className="relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#15151b] p-3.5 transition-all"
      style={{ boxShadow: running ? `0 0 0 1px ${timer.color}33, 0 12px 32px -12px ${timer.color}44` : undefined }}
    >
      {/* top color hairline */}
      <div className="absolute inset-x-0 top-0 h-[2.5px]" style={{ background: `linear-gradient(90deg, transparent, ${timer.color}, transparent)`, opacity: running ? 1 : 0.35 }} />

      <div className="flex items-center gap-3.5">
        <TimerRing totalMs={timer.totalMs} remainingMs={rem} color={timer.color} running={running} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[15px] font-semibold text-white">{timer.name}</p>
            {done ? (
              <span className="rounded-full bg-[#3EFFA2]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3EFFA2]">Done</span>
            ) : running ? (
              <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide" style={{ background: `${timer.color}1f`, color: timer.color }}>
                <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: timer.color }} /> Live
              </span>
            ) : (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-400">Paused</span>
            )}
          </div>

          <p className={`tabular mt-0.5 text-[30px] font-bold leading-none tracking-tight ${urgent ? "text-[#ff6b6b]" : done ? "text-zinc-500" : "text-white"}`}>
            {formatClock(rem)}
          </p>

          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
            {group ? (
              <span className="flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 font-medium text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: group.color }} />
                {group.name}
              </span>
            ) : (
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-medium">No group</span>
            )}
            <span className="tabular">· {Math.round(timer.totalMs / 60000) || 1}m total</span>
            {running && timer.endsAt && (
              <span className="hidden items-center gap-0.5 sm:flex">
                <Bell size={10} /> {new Date(timer.endsAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="mt-3 flex items-center gap-2">
        {done ? (
          <>
            <button onClick={onRestart} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D8FF3E] text-[13px] font-bold text-black transition active:scale-[0.97]">
              <RotateCcw size={15} strokeWidth={2.5} /> Restart
            </button>
            <button onClick={onDelete} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-zinc-400 transition active:scale-95 hover:text-white">
              <Trash2 size={16} />
            </button>
          </>
        ) : running ? (
          <>
            <button onClick={onPause} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white text-[13px] font-bold text-black transition active:scale-[0.97]">
              <Pause size={15} strokeWidth={2.5} /> Pause
            </button>
            <button onClick={onExtend} title="+1 min" className="flex h-10 items-center gap-1 rounded-xl bg-white/[0.07] px-3 text-[12px] font-bold text-white transition active:scale-95">
              <Plus size={14} strokeWidth={2.5} /> 1:00
            </button>
            <button onClick={onRestart} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-zinc-300 transition active:scale-95">
              <RotateCcw size={15} />
            </button>
          </>
        ) : (
          <>
            <button onClick={onResume} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold text-black transition active:scale-[0.97]" style={{ background: timer.color }}>
              <Play size={15} strokeWidth={2.5} /> Resume
            </button>
            <button onClick={onRestart} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-zinc-300 transition active:scale-95">
              <RotateCcw size={15} />
            </button>
          </>
        )}
        {!done && (
          <div className="flex gap-1.5">
            <button onClick={onEdit} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-zinc-400 transition active:scale-95 hover:text-white">
              <Pencil size={14} />
            </button>
            <button onClick={onDelete} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-zinc-400 transition active:scale-95 hover:text-[#ff6b6b]">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
