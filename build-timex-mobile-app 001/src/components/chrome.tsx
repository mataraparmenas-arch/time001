import { Bell, BellOff, Crown, LayoutGrid, Settings2, Timer as TimerIcon, Zap } from "lucide-react";
import type { TabId } from "../types";
import { notifySupport } from "../lib/notify";
import { useState } from "react";

export function AppHeader({
  activeCount,
  isPremium,
  onUpgrade,
  now,
}: {
  activeCount: number;
  isPremium: boolean;
  onUpgrade: () => void;
  now: number;
}) {
  const [perm] = useState(notifySupport());
  const clock = new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="px-4 pb-2 pt-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D8FF3E] shadow-[0_6px_24px_-6px_#D8FF3E99]">
            <TimerIcon size={20} strokeWidth={2.5} className="text-black" />
          </span>
          <div>
            <h1 className="text-[19px] font-extrabold leading-none tracking-tight text-white">
              Time<span className="text-[#D8FF3E]">X</span>
            </h1>
            <p className="tabular mt-0.5 text-[11px] font-medium text-zinc-500">{clock} · {activeCount} active</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full ${perm === "granted" ? "bg-[#3EFFA2]/15 text-[#3EFFA2]" : "bg-white/[0.07] text-zinc-500"}`} title={`Notifications: ${perm}`}>
            {perm === "granted" ? <Bell size={15} /> : <BellOff size={15} />}
          </span>
          {!isPremium && (
            <button onClick={onUpgrade} className="flex h-9 items-center gap-1 rounded-full bg-gradient-to-r from-[#D8FF3E] to-[#b8e62e] px-3.5 text-[12px] font-extrabold text-black transition active:scale-95">
              <Crown size={13} strokeWidth={2.5} /> PRO
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function BottomTabs({
  tab,
  setTab,
  onNew,
}: {
  tab: TabId;
  setTab: (t: TabId) => void;
  onNew: () => void;
}) {
  const items: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "timers", label: "Timers", icon: <Zap size={19} /> },
    { id: "presets", label: "Presets", icon: <LayoutGrid size={19} /> },
    { id: "groups", label: "Groups", icon: <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg> },
    { id: "settings", label: "Settings", icon: <Settings2 size={19} /> },
  ];
  return (
    <div className="absolute inset-x-3 bottom-3 z-40">
      <div className="flex items-center rounded-[24px] border border-white/10 bg-[#101014]/95 px-2 py-2 shadow-[0_16px_48px_-8px_black] backdrop-blur-xl">
        {items.slice(0, 2).map((it) => (
          <TabBtn key={it.id} active={tab === it.id} label={it.label} icon={it.icon} onClick={() => setTab(it.id)} />
        ))}
        <button onClick={onNew} className="mx-1 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[18px] bg-[#D8FF3E] text-[26px] font-light text-black shadow-[0_8px_24px_-6px_#D8FF3Eaa] transition active:scale-90" aria-label="New timer">
          +
        </button>
        {items.slice(2).map((it) => (
          <TabBtn key={it.id} active={tab === it.id} label={it.label} icon={it.icon} onClick={() => setTab(it.id)} />
        ))}
      </div>
    </div>
  );
}

function TabBtn({ active, label, icon, onClick }: { active: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold transition ${active ? "text-[#D8FF3E]" : "text-zinc-500"}`}>
      <span className={`flex h-8 items-center justify-center rounded-xl px-4 transition ${active ? "bg-[#D8FF3E]/15" : ""}`}>{icon}</span>
      {label}
    </button>
  );
}

export function AdBanner({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <div className="absolute inset-x-4 bottom-[92px] z-30">
      <div className="flex items-center gap-2.5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1a1a21]/95 px-3 py-2 backdrop-blur">
        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">Ad</span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="animate-ticker flex w-max gap-8 whitespace-nowrap text-[11px] font-medium text-zinc-400">
            <span>⚡ Focus Brew — 40% off annual plans · Try Premium free for 7 days ·</span>
            <span>⚡ Focus Brew — 40% off annual plans · Try Premium free for 7 days ·</span>
          </div>
        </div>
        <button onClick={onUpgrade} className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-black">Remove</button>
      </div>
    </div>
  );
}
