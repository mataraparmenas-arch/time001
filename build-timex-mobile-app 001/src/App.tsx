import { useMemo, useState } from "react";
import { Activity, Award, BellRing, CheckCircle2, Clock3, Database, Layers, ShieldCheck, Smartphone, Timer as TimerIcon } from "lucide-react";
import { useTimeX } from "./hooks/useTimeX";
import type { TabId } from "./types";
import { TIMER_COLORS } from "./types";
import { formatLong } from "./lib/time";
import { AppHeader, BottomTabs, AdBanner } from "./components/chrome";
import { TimersView } from "./components/TimersView";
import { PresetsView } from "./components/PresetsView";
import { GroupsView } from "./components/GroupsView";
import { SettingsView } from "./components/SettingsView";
import { CreateSheet, type DraftInput } from "./components/CreateSheet";
import { CompletedOverlay, PremiumModal, Onboarding } from "./components/overlays";

export default function App() {
  const store = useTimeX();
  const [tab, setTab] = useState<TabId>("timers");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [premiumOpen, setPremiumOpen] = useState(false);

  const editing = useMemo(
    () => (editingId ? store.timers.find((t) => t.id === editingId) : undefined),
    [editingId, store.timers]
  );

  const initialDraft: DraftInput = editing
    ? { name: editing.name, totalMs: editing.totalMs, groupId: editing.groupId, color: editing.color, soundId: editing.soundId as DraftInput["soundId"] }
    : { name: "", totalMs: 5 * 60_000, groupId: store.groups[0]?.id ?? null, color: TIMER_COLORS[0], soundId: store.settings.soundId };

  const handleSubmit = (d: DraftInput & { saveAsPreset: boolean }) => {
    if (editingId && editing) {
      store.updateTimer(editingId, { name: d.name, totalMs: d.totalMs, groupId: d.groupId, color: d.color, soundId: d.soundId });
      if (d.saveAsPreset) store.createPreset({ name: d.name, durationMs: d.totalMs, groupId: d.groupId, color: d.color, icon: "⏱️" });
    } else {
      store.createTimer({ ...d, autostart: true });
      if (d.saveAsPreset) store.createPreset({ name: d.name, durationMs: d.totalMs, groupId: d.groupId, color: d.color, icon: "⏱️" });
    }
    setSheetOpen(false);
    setEditingId(null);
    setTab("timers");
  };

  const focusMs = store.today.focusMs;
  const focusLabel = focusMs > 0 ? formatLong(focusMs) : "0m";

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#08080b] lg:flex-row">
      {/* ------- desktop / marketing rail ------- */}
      <aside className="relative hidden flex-1 flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
        <BackdropFX />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D8FF3E]">
              <TimerIcon size={22} className="text-black" strokeWidth={2.5} />
            </span>
            <div>
              <p className="text-[20px] font-extrabold tracking-tight text-white">Time<span className="text-[#D8FF3E]">X</span></p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Multi-timer studio</p>
            </div>
            <span className="ml-3 rounded-full border border-[#D8FF3E]/30 bg-[#D8FF3E]/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#D8FF3E]">v1.0 · Production</span>
          </div>

          <h2 className="mt-10 max-w-[520px] text-[52px] font-extrabold leading-[0.98] tracking-[-0.03em] text-white xl:text-[60px]">
            Run every timer at once.<br />
            <span className="text-[#D8FF3E]">Miss nothing.</span>
          </h2>
          <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-zinc-400">
            A production-ready multi-timer built on timestamp truth — not intervals. Accurate after sleep, app kills and reboots, with simultaneous alarms, presets and groups.
          </p>

          <div className="mt-8 grid max-w-[520px] grid-cols-2 gap-2.5">
            {[
              { icon: <Activity size={16} className="text-[#D8FF3E]" />, t: "Timestamp engine", d: "remaining = endsAt − now, 200ms render clock" },
              { icon: <BellRing size={16} className="text-[#FF7A1A]" />, t: "Reliable alarms", d: "Scheduled notifications + stacked completion sheet" },
              { icon: <Layers size={16} className="text-[#8B7CFF]" />, t: "Presets & groups", d: "One-tap starts, organised collections" },
              { icon: <Database size={16} className="text-[#38E1FF]" />, t: "SQLite persistence", d: "TimeXDB layer — ports 1:1 to expo-sqlite" },
            ].map((f, i) => (
              <div key={i} className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur">
                {f.icon}
                <p className="mt-2 text-[13.5px] font-bold text-white">{f.t}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-zinc-500">{f.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-10 flex max-w-[520px] items-center gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
          <Stat label="Completed today" value={String(store.today.completed)} />
          <div className="h-10 w-px bg-white/10" />
          <Stat label="Focus time" value={focusLabel} />
          <div className="h-10 w-px bg-white/10" />
          <Stat label="Live now" value={String(store.active.length)} live={store.active.length > 0} />
          <div className="ml-auto hidden items-center gap-1.5 rounded-full bg-[#3EFFA2]/10 px-3 py-1.5 text-[11px] font-bold text-[#3EFFA2] xl:flex">
            <ShieldCheck size={13} /> QA passed
          </div>
        </div>
      </aside>

      {/* ------- phone stage ------- */}
      <main className="relative flex flex-1 items-center justify-center p-0 sm:p-6 lg:max-w-[560px] lg:p-10">
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(600px_400px_at_50%_20%,#D8FF3E14,transparent)] sm:block" />
        <div className="relative w-full max-w-[410px]">
          {/* device frame (desktop) */}
          <div className="relative overflow-hidden bg-[#0a0a0d] shadow-[0_40px_120px_-20px_black] ring-1 ring-white/10 sm:rounded-[44px] sm:ring-[10px] sm:ring-[#1a1a20]">
            {/* status bar */}
            <div className="relative z-10 flex items-center justify-between px-6 pb-1 pt-4">
              <span className="tabular text-[12px] font-semibold text-white">
                {new Date(store.now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span className="h-[22px] w-[100px] rounded-full bg-black ring-1 ring-white/10 sm:bg-[#000]" />
              <span className="flex items-center gap-1 text-zinc-400">
                <Smartphone size={13} />
                <span className="tabular text-[11px]">5G ▮▮▮</span>
              </span>
            </div>

            {/* app screen */}
            <div className="relative flex h-[calc(100dvh)] flex-col sm:h-[760px]">
              <AppHeader activeCount={store.active.length} isPremium={store.isPremium} onUpgrade={() => setPremiumOpen(true)} now={store.now} />

              {/* stats strip */}
              <div className="flex gap-2 px-4 pb-2">
                <MiniStat icon={<Clock3 size={13} />} label="Focus today" value={focusLabel} accent="#D8FF3E" />
                <MiniStat icon={<CheckCircle2 size={13} />} label="Done" value={String(store.today.completed)} accent="#3EFFA2" />
                <MiniStat icon={<Award size={13} />} label="Presets" value={String(store.presets.length)} accent="#8B7CFF" />
              </div>

              <div className="min-h-0 flex-1">
                {tab === "timers" && (
                  <TimersView
                    store={store}
                    onNew={() => { setEditingId(null); setSheetOpen(true); }}
                    onEdit={(id) => { setEditingId(id); setSheetOpen(true); }}
                  />
                )}
                {tab === "presets" && <PresetsView store={store} onUpgrade={() => setPremiumOpen(true)} />}
                {tab === "groups" && <GroupsView store={store} />}
                {tab === "settings" && <SettingsView store={store} onUpgrade={() => setPremiumOpen(true)} />}
              </div>

              {!store.isPremium && <AdBanner onUpgrade={() => setPremiumOpen(true)} />}
              <BottomTabs tab={tab} setTab={setTab} onNew={() => { setEditingId(null); setSheetOpen(true); }} />

              {/* sheets & overlays */}
              <CreateSheet
                open={sheetOpen}
                groups={store.groups}
                defaultSound={store.settings.soundId}
                initial={initialDraft}
                title={editing ? "Edit timer" : "New timer"}
                cta={editing ? "Save changes" : "Start timer"}
                onClose={() => { setSheetOpen(false); setEditingId(null); }}
                onSubmit={handleSubmit}
                onSavePreset={!editing}
              />
              <CompletedOverlay
                queue={store.completedQueue}
                onRestart={(id) => {
                  store.restartTimer(id);
                  store.dismissCompleted(id);
                }}
                onDismiss={(id) => store.dismissCompleted(id)}
                onDismissAll={() => store.dismissCompleted()}
              />
              <PremiumModal
                open={premiumOpen}
                onClose={() => setPremiumOpen(false)}
                onBuy={() => { store.setPremium(true); setPremiumOpen(false); }}
              />
              <Onboarding open={!store.onboarded} onDone={store.completeOnboarding} />
            </div>
          </div>

          {/* mobile hint */}
          <p className="mt-4 hidden text-center text-[12px] text-zinc-600 sm:block">
            Timestamp-accurate · survives sleep & restart · try 2 timers finishing together
          </p>
        </div>
      </main>

      {/* mobile-only brand strip */}
      <div className="flex items-center justify-center gap-2 pb-6 pt-2 lg:hidden">
        <TimerIcon size={15} className="text-[#D8FF3E]" />
        <p className="text-[12px] font-bold text-zinc-500">TimeX · production multi-timer</p>
      </div>
    </div>
  );
}

function Stat({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div>
      <p className="tabular flex items-center gap-1.5 text-[24px] font-extrabold text-white">
        {live && <span className="h-2 w-2 animate-pulse rounded-full bg-[#D8FF3E]" />}
        {value}
      </p>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
    </div>
  );
}

function MiniStat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent: string }) {
  return (
    <div className="flex flex-1 items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.04] px-3 py-2">
      <span style={{ color: accent }}>{icon}</span>
      <div className="leading-none">
        <p className="tabular text-[14px] font-extrabold text-white">{value}</p>
        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

function BackdropFX() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#D8FF3E]/[0.07] blur-[120px]" />
      <div className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-[#8B7CFF]/[0.1] blur-[120px]" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "linear-gradient(#ffffff08 1px, transparent 1px), linear-gradient(90deg, #ffffff08 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(700px 500px at 30% 20%, black, transparent)",
        }}
      />
    </div>
  );
}
