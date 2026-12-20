import { BellRing, Check, Crown, Play, RotateCcw, ShieldCheck, Sparkles, Timer as TimerIcon, X, Zap } from "lucide-react";
import type { CompletedEvent } from "../hooks/useTimeX";
import { formatLong } from "../lib/time";

export function CompletedOverlay({
  queue,
  onRestart,
  onDismiss,
  onDismissAll,
}: {
  queue: CompletedEvent[];
  onRestart: (id: string) => void;
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
}) {
  if (queue.length === 0) return null;
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onDismissAll} />
      <div className="animate-pop relative w-full max-w-[340px] overflow-hidden rounded-[28px] border border-white/10 bg-[#131318] p-5 text-center">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D8FF3E] via-[#3EFFA2] to-[#8B7CFF]" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D8FF3E]/15">
          <BellRing size={28} className="animate-alarm text-[#D8FF3E]" />
        </div>
        <h2 className="mt-3 text-[20px] font-extrabold tracking-tight text-white">
          {queue.length === 1 ? "Time's up!" : `${queue.length} timers done!`}
        </h2>
        <p className="text-[12px] text-zinc-500">
          {queue.length === 1 ? "Your countdown has finished." : "Multiple countdowns finished together."}
        </p>

        <div className="mt-3 max-h-[220px] space-y-2 overflow-y-auto nice-scroll">
          {queue.map(({ timer }) => (
            <div key={timer.id + timer.completedAt} className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-2.5 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[18px]" style={{ background: `${timer.color}1e` }}>
                ⏰
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-bold text-white">{timer.name}</p>
                <p className="tabular text-[11px] text-zinc-500">{formatLong(timer.totalMs)} · finished</p>
              </div>
              <button onClick={() => onRestart(timer.id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-black" style={{ background: timer.color }} title="Restart">
                <RotateCcw size={14} strokeWidth={2.5} />
              </button>
              <button onClick={() => onDismiss(timer.id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-zinc-300" title="Dismiss">
                <Check size={14} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              queue.forEach(({ timer }) => onRestart(timer.id));
              onDismissAll();
            }}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#D8FF3E] text-[13px] font-extrabold text-black"
          >
            <RotateCcw size={14} strokeWidth={2.5} /> Restart all
          </button>
          <button onClick={onDismissAll} className="h-11 flex-1 rounded-2xl bg-white/10 text-[13px] font-extrabold text-white">
            Dismiss{queue.length > 1 ? ` (${queue.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PremiumModal({ open, onClose, onBuy }: { open: boolean; onClose: () => void; onBuy: () => void }) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-[60] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-sheet relative w-full rounded-t-[28px] border-t border-[#D8FF3E]/25 bg-[#121216] p-6 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <button onClick={onClose} className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300">
          <X size={16} />
        </button>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D8FF3E] to-[#9fd400] text-black">
            <Crown size={22} />
          </span>
          <div>
            <h2 className="text-[20px] font-extrabold tracking-tight text-white">TimeX Premium</h2>
            <p className="text-[12px] text-zinc-400">Ad-free focus, unlimited power</p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {[
            { icon: <Zap size={15} className="text-[#D8FF3E]" />, t: "Ad-free experience", d: "Zero banners, zero interruptions" },
            { icon: <Sparkles size={15} className="text-[#8B7CFF]" />, t: "Unlimited presets & groups", d: "Custom packs, shared templates, icons" },
            { icon: <ShieldCheck size={15} className="text-[#3EFFA2]" />, t: "Advanced reliability", d: "Priority alarm channel + cloud backup (soon)" },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07]">{f.icon}</span>
              <div>
                <p className="text-[13.5px] font-bold text-white">{f.t}</p>
                <p className="text-[12px] text-zinc-500">{f.d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-500">Monthly</p>
            <p className="tabular mt-0.5 text-[20px] font-extrabold text-white">$2.99</p>
            <p className="text-[11px] text-zinc-500">/month</p>
          </div>
          <div className="relative rounded-2xl border border-[#D8FF3E]/50 bg-[#D8FF3E]/[0.08] p-3 text-center">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[#D8FF3E] px-2 py-0.5 text-[9px] font-extrabold uppercase text-black">Best value</span>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#D8FF3E]">Yearly</p>
            <p className="tabular mt-0.5 text-[20px] font-extrabold text-white">$19.99</p>
            <p className="text-[11px] text-zinc-500">/year · save 44%</p>
          </div>
        </div>

        <button onClick={onBuy} className="mt-4 h-[52px] w-full rounded-2xl bg-[#D8FF3E] text-[15px] font-extrabold text-black shadow-[0_8px_32px_-8px_#D8FF3E88] transition active:scale-[0.98]">
          Start 7-day free trial
        </button>
        <p className="mt-2 text-center text-[11px] text-zinc-600">Modular billing via RevenueCat / Play Billing · cancel anytime</p>
      </div>
    </div>
  );
}

export function Onboarding({ open, onDone }: { open: boolean; onDone: () => void }) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-[70] flex flex-col justify-end bg-gradient-to-b from-[#0a0a0d] via-[#0a0a0d]/95 to-[#16210a] p-6 pb-10">
      <div className="flex-1" />
      <div className="animate-pop">
        <span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#D8FF3E] shadow-[0_12px_40px_-8px_#D8FF3E99]">
          <TimerIcon size={26} className="text-black" strokeWidth={2.5} />
        </span>
        <h1 className="mt-4 text-[32px] font-extrabold leading-[1.05] tracking-tight text-white">
          Every second,<br />under <span className="text-[#D8FF3E]">control.</span>
        </h1>
        <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed text-zinc-400">
          Run unlimited countdowns at once. Timestamp-accurate — survives sleep, kills & reboots.
        </p>
        <div className="mt-4 space-y-2">
          {[
            "Multiple simultaneous timers with live rings",
            "Presets + groups for cooking, focus, workouts",
            "Reliable alarms & notifications on completion",
          ].map((t, i) => (
            <div key={i} className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D8FF3E]/15 text-[#D8FF3E]"><Check size={13} strokeWidth={3} /></span>
              {t}
            </div>
          ))}
        </div>
        <button onClick={onDone} className="mt-6 flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#D8FF3E] text-[15px] font-extrabold text-black transition active:scale-[0.98]">
          <Play size={16} strokeWidth={2.5} /> Start timing
        </button>
        <p className="mt-2.5 text-center text-[11px] text-zinc-600">Free forever · no account needed · data stays on device</p>
      </div>
    </div>
  );
}
