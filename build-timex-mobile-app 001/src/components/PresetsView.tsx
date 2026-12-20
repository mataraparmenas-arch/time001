import { Crown, Play, Trash2 } from "lucide-react";
import type { TimeXStore } from "../hooks/useTimeX";
import { formatLong } from "../lib/time";

export function PresetsView({ store, onUpgrade }: { store: TimeXStore; onUpgrade: () => void }) {
  const { presets, groups, startFromPreset, deletePreset, isPremium } = store;
  const FREE_LIMIT = 8;
  const locked = !isPremium && presets.length >= FREE_LIMIT;

  return (
    <div className="flex h-full flex-col px-4">
      <div className="rounded-[20px] border border-white/[0.07] bg-gradient-to-br from-[#8B7CFF]/20 via-[#15151b] to-[#15151b] p-4">
        <h3 className="text-[15px] font-extrabold text-white">One-tap starts</h3>
        <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
          Reusable presets launch instantly. {isPremium ? "Premium unlocked — unlimited presets." : `Free plan: ${presets.length}/${FREE_LIMIT} presets used.`}
        </p>
        {!isPremium && (
          <button onClick={onUpgrade} className="mt-2.5 flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12px] font-bold text-black">
            <Crown size={14} /> Unlock unlimited
          </button>
        )}
      </div>

      <div className="mt-3 grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto nice-scroll pb-40">
        {presets.map((p) => {
          const g = groups.find((x) => x.id === p.groupId);
          return (
            <div key={p.id} className="group relative flex flex-col rounded-[20px] border border-white/[0.07] bg-[#15151b] p-3">
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-[19px]" style={{ background: `${p.color}1e` }}>
                  {p.icon}
                </span>
                {!p.builtIn && (
                  <button onClick={() => deletePreset(p.id)} className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-600 hover:text-[#ff6b6b]">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              <p className="mt-2 truncate text-[13.5px] font-bold text-white">{p.name}</p>
              <p className="tabular text-[12px] text-zinc-500">{formatLong(p.durationMs)}{g ? ` · ${g.name}` : ""}</p>
              <button
                onClick={() => startFromPreset(p)}
                className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-xl text-[12px] font-extrabold text-black transition active:scale-[0.97]"
                style={{ background: p.color }}
              >
                <Play size={13} strokeWidth={2.8} /> Start
              </button>
              <p className="tabular mt-1.5 text-center text-[10px] text-zinc-600">{p.uses} uses</p>
            </div>
          );
        })}

        {/* new preset slot */}
        <button
          onClick={onUpgrade}
          disabled={false}
          className={`flex min-h-[170px] flex-col items-center justify-center gap-1.5 rounded-[20px] border border-dashed p-3 text-center transition ${locked ? "border-[#D8FF3E]/30 bg-[#D8FF3E]/[0.04]" : "border-white/15 bg-white/[0.02]"}`}
          title={locked ? "Premium" : "Create via + button"}
        >
          {locked ? (
            <>
              <Crown size={20} className="text-[#D8FF3E]" />
              <p className="text-[12px] font-bold text-white">Premium presets</p>
              <p className="text-[11px] leading-snug text-zinc-500">Unlimited customs, shared packs & icons</p>
            </>
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[20px] font-light text-white">+</span>
              <p className="text-[12px] font-bold text-zinc-300">Save current as preset</p>
              <p className="text-[11px] text-zinc-600">Use “save as preset” when creating</p>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
