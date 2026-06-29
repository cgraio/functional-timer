"use client";

import { MODE_META, TimerConfig } from "@/lib/types";
import { buildSegments, totalDuration } from "@/lib/buildSegments";
import { fmt } from "@/lib/useEngine";

function Stepper({
  label,
  value,
  set,
  step = 1,
  min = 0,
  max = 9999,
  suffix,
}: {
  label: string;
  value: number;
  set: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className="flex items-center justify-between rounded-xl bg-neutral-900 border border-neutral-800 px-4 py-3">
      <span className="text-neutral-300">{label}</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => set(clamp(value - step))}
          className="w-10 h-10 rounded-full bg-neutral-800 text-2xl font-bold active:scale-90 transition disabled:opacity-30"
          disabled={value <= min}
        >
          −
        </button>
        <span className="tnum w-16 text-center text-xl font-bold">
          {value}
          {suffix && <span className="text-sm text-neutral-500">{suffix}</span>}
        </span>
        <button
          onClick={() => set(clamp(value + step))}
          className="w-10 h-10 rounded-full bg-neutral-800 text-2xl font-bold active:scale-90 transition disabled:opacity-30"
          disabled={value >= max}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function ConfigScreen({
  config,
  setConfig,
  onStart,
  onBack,
}: {
  config: TimerConfig;
  setConfig: (c: TimerConfig) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const meta = MODE_META[config.mode];
  const set = (patch: Partial<TimerConfig>) =>
    setConfig({ ...config, ...patch });

  const segs = buildSegments(config);
  const total = totalDuration(segs);

  return (
    <main className="flex-1 flex flex-col px-5 py-6 max-w-md mx-auto w-full">
      <header className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 text-xl active:scale-90"
        >
          ‹
        </button>
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <span>{meta.emoji}</span> {meta.name}
          </h1>
          <p className="text-sm text-neutral-400">{meta.tagline}</p>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        <Stepper
          label="Preparación"
          value={config.prepTime}
          set={(v) => set({ prepTime: v })}
          step={5}
          max={60}
          suffix="s"
        />

        {(config.mode === "amrap" || config.mode === "countdown") && (
          <>
            <Stepper
              label="Minutos"
              value={config.minutes}
              set={(v) => set({ minutes: v })}
              max={180}
            />
            <Stepper
              label="Segundos"
              value={config.seconds}
              set={(v) => set({ seconds: v })}
              step={5}
              max={59}
            />
          </>
        )}

        {config.mode === "fortime" && (
          <Stepper
            label="Tope (0 = sin tope)"
            value={config.capMinutes}
            set={(v) => set({ capMinutes: v })}
            max={180}
            suffix="min"
          />
        )}

        {config.mode === "emom" && (
          <>
            <Stepper
              label="Rondas"
              value={config.emomRounds}
              set={(v) => set({ emomRounds: v })}
              min={1}
              max={60}
            />
            <Stepper
              label="Intervalo"
              value={config.emomIntervalSec}
              set={(v) => set({ emomIntervalSec: v })}
              step={5}
              min={5}
              max={300}
              suffix="s"
            />
          </>
        )}

        {config.mode === "tabata" && (
          <>
            <Stepper
              label="Trabajo"
              value={config.workSec}
              set={(v) => set({ workSec: v })}
              step={5}
              min={5}
              max={600}
              suffix="s"
            />
            <Stepper
              label="Descanso"
              value={config.restSec}
              set={(v) => set({ restSec: v })}
              step={5}
              min={0}
              max={600}
              suffix="s"
            />
            <Stepper
              label="Rondas"
              value={config.rounds}
              set={(v) => set({ rounds: v })}
              min={1}
              max={50}
            />
            <Stepper
              label="Series"
              value={config.sets}
              set={(v) => set({ sets: v })}
              min={1}
              max={20}
            />
            {config.sets > 1 && (
              <Stepper
                label="Descanso entre series"
                value={config.restBetweenSets}
                set={(v) => set({ restBetweenSets: v })}
                step={10}
                min={0}
                max={600}
                suffix="s"
              />
            )}
          </>
        )}
      </div>

      <div className="mt-6 rounded-xl bg-neutral-900/60 border border-neutral-800 px-4 py-3 text-sm text-neutral-400">
        {total === null ? (
          <span>Duración: abierta (cronómetro ascendente)</span>
        ) : (
          <span>
            Duración total:{" "}
            <span className="text-neutral-100 font-bold tnum">{fmt(total)}</span>{" "}
            · {segs.length} segmento{segs.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <button
        onClick={onStart}
        className="mt-auto sticky bottom-4 w-full rounded-2xl bg-emerald-500 text-black text-xl font-black py-4 active:scale-[0.98] transition shadow-lg shadow-emerald-500/20"
      >
        EMPEZAR ▶
      </button>
    </main>
  );
}
