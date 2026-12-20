import { useEffect, useMemo, useState } from "react";
import { BookmarkPlus, Check, Minus, Plus, Timer as TimerIcon, Volume2, X } from "lucide-react";
import type { SoundId, TimerGroup } from "../types";
import { SOUND_LABELS, TIMER_COLORS } from "../types";
import { formatLong } from "../lib/time";
import { previewSound } from "../lib/sounds";

export interface DraftInput {
  name: string;
  totalMs: number;
  groupId: string | null;
  color: string;
  soundId: SoundId;
}

export function CreateSheet({
  open,
  groups,
  defaultSound,
  initial,
  title,
  cta,
  onClose,
  onSubmit,
  onSavePreset,
}: {
  open: boolean;
  groups: TimerGroup[];
  defaultSound: SoundId;
  initial: DraftInput;
  title: string;
  cta: string;
  onClose: () => void;
  onSubmit: (d: DraftInput & { saveAsPreset: boolean }) => void;
  onSavePreset?: boolean;
}) {
  const [name, setName] = useState(initial.name);
  const [h, setH] = useState(Math.floor(initial.totalMs / 3600000));
  const [m, setM] = useState(Math.floor((initial.totalMs % 3600000) / 60000));
  const [s, setS] = useState(Math.floor((initial.totalMs % 60000) / 1000));
  const [groupId, setGroupId] = useState<string | null>(initial.groupId);
  const [color, setColor] = useState(initial.color);
  const [soundId, setSoundId] = useState<SoundId>(initial.soundId ?? defaultSound);
  const [saveAsPreset, setSaveAsPreset] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initial.name);
      setH(Math.floor(initial.totalMs / 3600000));
      setM(Math.floor((initial.totalMs % 3600000) / 60000));
      setS(Math.floor((initial.totalMs % 60000) / 1000));
      setGroupId(initial.groupId);
      setColor(initial.color);
      setSoundId(initial.soundId ?? defaultSound);
      setSaveAsPreset(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const totalMs = useMemo(() => (h * 3600 + m * 60 + s) * 1000, [h, m, s]);
  const valid = totalMs >= 1000;

  if (!open) return null;

  const Stepper = ({ label, value, set, max }: { label: string; value: number; set: (v: number) => void; max: number }) => (
    <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] p-2 text-center">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <div className="mt-1 flex items-center justify-center gap-1">
        <button onClick={() => set(value <= 0 ? max : value - 1)} className="roller-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white">
          <Minus size={13} />
        </button>
        <span className="tabular w-10 text-center text-[26px] font-bold text-white">{String(value).padStart(2, "0")}</span>
        <button onClick={() => set(value >= max ? 0 : value + 1)} className="roller-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white">
          <Plus size={13} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-sheet relative max-h-[92%] w-full overflow-y-auto nice-scroll rounded-t-[28px] border-t border-white/10 bg-[#131318] p-5 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[19px] font-extrabold tracking-tight text-white">{title}</h2>
            <p className="tabular text-[12px] text-zinc-500">
              {valid ? formatLong(totalMs) + " total" : "Set a duration to continue"}
            </p>
          </div>
          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300">
            <X size={16} />
          </button>
        </div>

        {/* duration hero */}
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0c0c10] py-4" style={{ boxShadow: `inset 0 0 40px ${color}11` }}>
          <TimerIcon size={18} style={{ color }} />
          <span className="tabular text-[34px] font-bold tracking-tight text-white">
            {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <Stepper label="Hours" value={h} set={setH} max={23} />
          <Stepper label="Mins" value={m} set={setM} max={59} />
          <Stepper label="Secs" value={s} set={setS} max={59} />
        </div>

        {/* quick durations */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[60, 300, 600, 900, 1500, 1800, 2700, 3600].map((sec) => (
            <button
              key={sec}
              onClick={() => {
                setH(Math.floor(sec / 3600));
                setM(Math.floor((sec % 3600) / 60));
                setS(sec % 60);
              }}
              className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${totalMs === sec * 1000 ? "bg-[#D8FF3E] text-black" : "bg-white/[0.07] text-zinc-300"}`}
            >
              {sec < 600 ? `${sec / 60}m` : sec === 3600 ? "1h" : `${sec / 60}m`}
            </button>
          ))}
        </div>

        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Name</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          placeholder="e.g. Pasta, Sprint, Breathwork"
          className="mt-1.5 h-12 w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-[15px] font-medium text-white outline-none placeholder:text-zinc-600 focus:border-[#D8FF3E]/60"
        />

        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Group</p>
        <div className="mt-1.5 flex gap-1.5 overflow-x-auto nice-scroll pb-1">
          <button
            onClick={() => setGroupId(null)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${groupId === null ? "bg-white text-black" : "bg-white/[0.07] text-zinc-300"}`}
          >
            None
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setGroupId(g.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${groupId === g.id ? "bg-white text-black" : "bg-white/[0.07] text-zinc-300"}`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: g.color }} />
              {g.name}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Colour</p>
          <div className="h-6 w-6 rounded-full border-2 border-white/30" style={{ background: color }} />
        </div>
        <div className="mt-2 flex gap-2">
          {TIMER_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`h-9 w-9 rounded-full transition ${color === c ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#131318]" : "opacity-70"}`}
              style={{ background: c }}
            />
          ))}
        </div>

        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Alarm sound</p>
        <div className="mt-1.5 grid grid-cols-1 gap-1.5">
          {(Object.keys(SOUND_LABELS) as SoundId[]).map((id) => (
            <button
              key={id}
              onClick={() => {
                setSoundId(id);
                previewSound(id);
              }}
              className={`flex h-11 items-center justify-between rounded-xl border px-3.5 text-[13px] font-semibold transition ${soundId === id ? "border-[#D8FF3E]/60 bg-[#D8FF3E]/10 text-white" : "border-white/[0.07] bg-white/[0.04] text-zinc-300"}`}
            >
              <span className="flex items-center gap-2">
                <Volume2 size={14} className={soundId === id ? "text-[#D8FF3E]" : "text-zinc-500"} />
                {SOUND_LABELS[id]}
              </span>
              {soundId === id && <Check size={15} className="text-[#D8FF3E]" />}
            </button>
          ))}
        </div>

        {onSavePreset && (
          <button
            onClick={() => setSaveAsPreset(!saveAsPreset)}
            className={`mt-3 flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-[13px] font-semibold transition ${saveAsPreset ? "border-[#8B7CFF]/60 bg-[#8B7CFF]/10 text-white" : "border-white/[0.07] bg-white/[0.04] text-zinc-300"}`}
          >
            <span className="flex items-center gap-2">
              <BookmarkPlus size={15} className={saveAsPreset ? "text-[#8B7CFF]" : "text-zinc-500"} />
              Also save as reusable preset
            </span>
            <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${saveAsPreset ? "justify-end bg-[#8B7CFF]" : "justify-start bg-white/15"}`}>
              <span className="h-4 w-4 rounded-full bg-white" />
            </span>
          </button>
        )}

        <button
          disabled={!valid}
          onClick={() => valid && onSubmit({ name: name.trim() || "Untitled timer", totalMs, groupId, color, soundId, saveAsPreset })}
          className={`mt-4 h-[52px] w-full rounded-2xl text-[15px] font-extrabold transition active:scale-[0.98] ${valid ? "bg-[#D8FF3E] text-black shadow-[0_8px_32px_-8px_#D8FF3E88]" : "cursor-not-allowed bg-white/10 text-zinc-500"}`}
        >
          {cta} · {valid ? formatLong(totalMs) : "--"}
        </button>
      </div>
    </div>
  );
}
