import { CheckCheck, Pause, Plus, Search, TimerOff } from "lucide-react";
import type { TimeXStore } from "../hooks/useTimeX";
import { formatLong } from "../lib/time";
import { TimerCard } from "./TimerCard";

export function TimersView({
  store,
  onNew,
  onEdit,
}: {
  store: TimeXStore;
  onNew: () => void;
  onEdit: (id: string) => void;
}) {
  const { filtered, groups, activeGroupFilter, setActiveGroupFilter, query, setQuery, active, today, clearCompleted, pauseAll, pauseTimer, resumeTimer, restartTimer, extendTimer, deleteTimer } = store;
  const groupById = (id: string | null) => groups.find((g) => g.id === id);

  return (
    <div className="flex h-full flex-col">
      {/* search */}
      <div className="flex items-center gap-2 px-4 pt-1">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.05] px-3">
          <Search size={15} className="text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search timers…"
            className="w-full bg-transparent text-[13px] text-white outline-none placeholder:text-zinc-600"
          />
        </div>
        {active.length > 1 && (
          <button onClick={pauseAll} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/[0.07] text-white" title="Pause all">
            <Pause size={15} />
          </button>
        )}
      </div>

      {/* group filter */}
      <div className="mt-2.5 flex gap-1.5 overflow-x-auto nice-scroll px-4 pb-1">
        <button
          onClick={() => setActiveGroupFilter(null)}
          className={`shrink-0 rounded-full px-3.5 py-[7px] text-[12px] font-bold transition ${activeGroupFilter === null ? "bg-[#D8FF3E] text-black" : "bg-white/[0.07] text-zinc-300"}`}
        >
          All
        </button>
        {groups.map((g) => {
          const n = store.timers.filter((t) => t.groupId === g.id).length;
          return (
            <button
              key={g.id}
              onClick={() => setActiveGroupFilter(activeGroupFilter === g.id ? null : g.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-[7px] text-[12px] font-bold transition ${activeGroupFilter === g.id ? "bg-white text-black" : "bg-white/[0.07] text-zinc-300"}`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: g.color }} />
              {g.name}
              {n > 0 && <span className="tabular rounded-full bg-black/20 px-1.5 text-[10px]">{n}</span>}
            </button>
          );
        })}
      </div>

      {/* live summary */}
      {active.length > 0 && (
        <div className="mx-4 mt-2 flex items-center justify-between rounded-2xl border border-[#D8FF3E]/20 bg-gradient-to-r from-[#D8FF3E]/[0.12] to-transparent px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D8FF3E] opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D8FF3E]" />
            </span>
            <p className="text-[12px] font-bold text-white">
              {active.length} running
              <span className="font-medium text-zinc-400"> · longest {formatLong(Math.max(...active.map((a) => a.liveRemaining)))} left</span>
            </p>
          </div>
          <button onClick={pauseAll} className="text-[11px] font-bold uppercase tracking-wide text-[#D8FF3E]">Pause all</button>
        </div>
      )}

      {/* list */}
      <div className="mt-2 flex-1 overflow-y-auto nice-scroll px-4 pb-40">
        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center px-6 text-center">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[24px] border border-white/10 bg-white/[0.04]">
              <TimerOff size={28} className="text-zinc-600" />
            </div>
            <h3 className="mt-4 text-[17px] font-extrabold text-white">
              {query || activeGroupFilter ? "No timers match" : "No timers yet"}
            </h3>
            <p className="mt-1 max-w-[260px] text-[13px] leading-relaxed text-zinc-500">
              {query || activeGroupFilter
                ? "Try a different search or group filter."
                : "Create your first countdown. Run several at once — TimeX keeps every one accurate to the second."}
            </p>
            {!query && !activeGroupFilter && (
              <button onClick={onNew} className="mt-4 flex h-11 items-center gap-2 rounded-2xl bg-[#D8FF3E] px-5 text-[14px] font-bold text-black">
                <Plus size={16} strokeWidth={2.5} /> New timer
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 pb-2">
            {store.completed.length > 0 && (
              <div className="flex items-center justify-between px-1 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500">
                  {store.completed.length} completed · {today.completed} today
                </p>
                <button onClick={clearCompleted} className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-zinc-400">
                  <CheckCheck size={13} /> Clear
                </button>
              </div>
            )}
            {filtered.map((t) => (
              <TimerCard
                key={t.id}
                timer={t}
                group={groupById(t.groupId)}
                onPause={() => pauseTimer(t.id)}
                onResume={() => resumeTimer(t.id)}
                onRestart={() => restartTimer(t.id)}
                onExtend={() => extendTimer(t.id, 60_000)}
                onEdit={() => onEdit(t.id)}
                onDelete={() => deleteTimer(t.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
