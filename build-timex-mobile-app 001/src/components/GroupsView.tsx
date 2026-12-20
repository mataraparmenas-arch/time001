import { useState } from "react";
import { Check, FolderOpen, Plus, Trash2 } from "lucide-react";
import type { TimeXStore } from "../hooks/useTimeX";
import { GROUP_COLORS } from "../types";

const ICONS = ["🍳", "💼", "💪", "🧘", "📚", "🎮", "🏃", "🎨", "💤", "🌿", "⚡", "☕"];

export function GroupsView({ store }: { store: TimeXStore }) {
  const { groups, timers, presets, createGroup, deleteGroup } = store;
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(GROUP_COLORS[0]);
  const [icon, setIcon] = useState(ICONS[0]);

  return (
    <div className="flex h-full flex-col px-4">
      <div className="rounded-[20px] border border-white/[0.07] bg-[#15151b] p-4">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">New group</p>
        <div className="mt-2 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 24))}
            placeholder="e.g. Kitchen, Sprints…"
            className="h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 text-[14px] text-white outline-none placeholder:text-zinc-600 focus:border-[#D8FF3E]/60"
          />
          <button
            onClick={() => {
              if (!name.trim()) return;
              createGroup(name, color, icon);
              setName("");
            }}
            disabled={!name.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D8FF3E] text-black transition active:scale-95 disabled:opacity-30"
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {GROUP_COLORS.map((c) => (
            <button key={c} onClick={() => setColor(c)} className={`flex h-8 w-8 items-center justify-center rounded-full transition ${color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#15151b]" : "opacity-60"}`} style={{ background: c }}>
              {color === c && <Check size={13} className="text-black" strokeWidth={3} />}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5 overflow-x-auto nice-scroll">
          {ICONS.map((ic) => (
            <button key={ic} onClick={() => setIcon(ic)} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[16px] transition ${icon === ic ? "bg-white text-black" : "bg-white/[0.06]"}`}>
              {ic}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex-1 space-y-2 overflow-y-auto nice-scroll pb-40">
        {groups.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center">
            <FolderOpen size={28} className="text-zinc-700" />
            <p className="mt-2 text-[14px] font-bold text-white">No groups</p>
            <p className="text-[12px] text-zinc-500">Create one above to organise timers.</p>
          </div>
        )}
        {groups.map((g) => {
          const tCount = timers.filter((t) => t.groupId === g.id).length;
          const pCount = presets.filter((p) => p.groupId === g.id).length;
          const running = timers.filter((t) => t.groupId === g.id && t.status === "running").length;
          return (
            <div key={g.id} className="flex items-center gap-3 rounded-[20px] border border-white/[0.07] bg-[#15151b] p-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[20px]" style={{ background: `${g.color}1e` }}>
                {ICONS.includes(g.icon) ? g.icon : g.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-[14px] font-bold text-white">
                  {g.name}
                  {running > 0 && (
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase" style={{ background: `${g.color}22`, color: g.color }}>
                      {running} live
                    </span>
                  )}
                </p>
                <p className="text-[12px] text-zinc-500">{tCount} timers · {pCount} presets</p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full transition-all" style={{ width: `${tCount ? Math.min(100, (running / Math.max(1, tCount)) * 100 + 12) : 0}%`, background: g.color }} />
                </div>
              </div>
              <button onClick={() => deleteGroup(g.id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-zinc-500 hover:text-[#ff6b6b]">
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
