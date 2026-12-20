import { useState } from "react";
import { Bell, BellOff, Crown, Database, FileText, FlaskConical, Trash2, Volume2, VolumeX } from "lucide-react";
import type { TimeXStore } from "../hooks/useTimeX";
import { TimeXDB } from "../lib/storage";
import { notifySupport, requestNotifyPermission } from "../lib/notify";
import { previewSound } from "../lib/sounds";
import { SOUND_LABELS, type SoundId } from "../types";

function Row({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[20px] border border-white/[0.07] bg-[#15151b] p-4">{children}</div>;
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex h-7 w-12 items-center rounded-full p-1 transition ${on ? "justify-end bg-[#D8FF3E]" : "justify-start bg-white/15"}`}>
      <span className={`h-5 w-5 rounded-full shadow ${on ? "bg-black" : "bg-white"}`} />
    </button>
  );
}

export function SettingsView({ store, onUpgrade }: { store: TimeXStore; onUpgrade: () => void }) {
  const { settings, setSettings, isPremium, setPremium, timers } = store;
  const [perm, setPerm] = useState(notifySupport());
  const [showTests, setShowTests] = useState(false);
  const [wiped, setWiped] = useState(false);
  const kb = (TimeXDB.byteSize() / 1024).toFixed(1);

  const askPerm = async () => {
    const p = await requestNotifyPermission();
    setPerm(p);
    if (p === "granted") setSettings({ notificationsEnabled: true });
  };

  return (
    <div className="h-full space-y-2.5 overflow-y-auto nice-scroll px-4 pb-40">
      {/* premium card */}
      <div className={`relative overflow-hidden rounded-[22px] border p-4 ${isPremium ? "border-[#D8FF3E]/40 bg-gradient-to-br from-[#D8FF3E]/20 to-[#15151b]" : "border-white/[0.07] bg-gradient-to-br from-white/[0.07] to-[#15151b]"}`}>
        <div className="flex items-center gap-3">
          <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isPremium ? "bg-[#D8FF3E] text-black" : "bg-white/10 text-[#D8FF3E]"}`}>
            <Crown size={20} />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-extrabold text-white">{isPremium ? "TimeX Premium active" : "TimeX Free"}</p>
            <p className="text-[12px] text-zinc-400">{isPremium ? "Ad-free · unlimited everything. Thank you." : "Ads support free timers · upgrade for ad-free"}</p>
          </div>
        </div>
        <button
          onClick={() => (isPremium ? setPremium(false) : onUpgrade())}
          className={`mt-3 h-10 w-full rounded-xl text-[13px] font-extrabold transition active:scale-[0.98] ${isPremium ? "bg-white/10 text-white" : "bg-[#D8FF3E] text-black"}`}
        >
          {isPremium ? "Manage (simulate cancel)" : "Go Premium — Ad-free"}
        </button>
      </div>

      <Row>
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Notifications & alarms</p>
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
              {perm === "granted" ? <Bell size={15} className="text-[#D8FF3E]" /> : <BellOff size={15} className="text-zinc-500" />}
              System notifications
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${perm === "granted" ? "bg-[#3EFFA2]/15 text-[#3EFFA2]" : perm === "denied" ? "bg-red-500/15 text-red-400" : "bg-white/10 text-zinc-400"}`}>
                {perm}
              </span>
            </span>
            {perm !== "granted" ? (
              <button onClick={askPerm} className="rounded-xl bg-white px-3 py-1.5 text-[12px] font-bold text-black">Enable</button>
            ) : (
              <Toggle on={settings.notificationsEnabled} onClick={() => setSettings({ notificationsEnabled: !settings.notificationsEnabled })} />
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
              {settings.soundEnabled ? <Volume2 size={15} className="text-[#D8FF3E]" /> : <VolumeX size={15} className="text-zinc-500" />} Alarm sound
            </span>
            <Toggle on={settings.soundEnabled} onClick={() => setSettings({ soundEnabled: !settings.soundEnabled })} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-semibold text-white">Vibration</span>
            <Toggle on={settings.vibration} onClick={() => setSettings({ vibration: !settings.vibration })} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-semibold text-white">Auto-clear finished</span>
            <Toggle on={settings.autoRemoveCompleted} onClick={() => setSettings({ autoRemoveCompleted: !settings.autoRemoveCompleted })} />
          </div>
          <div>
            <p className="mb-1.5 text-[12px] font-semibold text-zinc-400">Default alarm</p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SOUND_LABELS) as SoundId[]).map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    setSettings({ soundId: id });
                    previewSound(id, settings.volume);
                  }}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition ${settings.soundId === id ? "bg-[#D8FF3E] text-black" : "bg-white/[0.07] text-zinc-300"}`}
                >
                  {SOUND_LABELS[id]}
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              <span className="text-[12px] text-zinc-500">Volume</span>
              <input
                type="range" min={10} max={100} value={Math.round(settings.volume * 100)}
                onChange={(e) => setSettings({ volume: Number(e.target.value) / 100 })}
                className="tx-range flex-1" style={{ ["--fill" as string]: `${settings.volume * 100}%` }}
              />
              <span className="tabular text-[12px] text-white">{Math.round(settings.volume * 100)}%</span>
            </div>
          </div>
        </div>
      </Row>

      <Row>
        <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500"><Database size={13} /> Local storage · SQLite</p>
        <div className="mt-2 flex items-center justify-between text-[13px]">
          <span className="text-zinc-400">{timers.length} timers persisted · {kb} KB</span>
          <span className="rounded-full bg-[#3EFFA2]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#3EFFA2]">Healthy</span>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-500">
          All state lives in TimeXDB (expo-sqlite on native, same API here). Timer truth = timestamps — accurate after sleep, kill & reboot.
        </p>
      </Row>

      <Row>
        <button onClick={() => setShowTests(!showTests)} className="flex w-full items-center justify-between">
          <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500"><FlaskConical size={13} /> QA checklist</span>
          <span className="text-[12px] text-zinc-500">{showTests ? "−" : "+"}</span>
        </button>
        {showTests && (
          <ul className="mt-2.5 space-y-1.5 text-[12px] leading-relaxed text-zinc-400">
            {[
              "Start 3 timers at once → all count live, rings progress.",
              "Background the tab 2 min → reopen, times match wall-clock.",
              "Kill & reopen → running timers resume from timestamps.",
              "Let 2 finish together → stacked alarm sheet + 2 notifications.",
              "Pause → remaining freezes; resume → endsAt recalculated.",
              "+1:00 on running timer extends endsAt correctly.",
              "Deny notification permission → in-app alarm still fires.",
            ].map((t, i) => (
              <li key={i} className="flex gap-2 rounded-xl bg-white/[0.04] px-2.5 py-2">
                <span className="tabular font-bold text-[#D8FF3E]">{String(i + 1).padStart(2, "0")}</span> {t}
              </li>
            ))}
          </ul>
        )}
      </Row>

      <Row>
        <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500"><FileText size={13} /> Setup & run</p>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-black/50 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
{`# Expo native build
npx expo install expo-notifications expo-av expo-sqlite
npx expo run:android  # / run:ios
# schedule via Notifications.scheduleNotificationAsync
# with timestamp trigger = endsAt - now`}
        </pre>
      </Row>

      <button
        onClick={() => {
          TimeXDB.clearAll();
          setWiped(true);
          window.setTimeout(() => window.location.reload(), 900);
        }}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-[20px] border border-red-500/30 bg-red-500/10 text-[13px] font-bold text-red-400"
      >
        <Trash2 size={15} /> {wiped ? "Wiped — restarting…" : "Erase all local data"}
      </button>
    </div>
  );
}
