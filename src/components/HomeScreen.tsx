"use client";

import { Mode, MODE_META } from "@/lib/types";

const ORDER: Mode[] = ["amrap", "emom", "tabata", "fortime", "countdown"];

export function HomeScreen({ onPick }: { onPick: (m: Mode) => void }) {
  return (
    <main className="flex-1 flex flex-col px-5 py-8 max-w-md mx-auto w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-black tracking-tight">Functional Timer</h1>
        <p className="text-neutral-400 mt-1">Elegí tu modo de entrenamiento</p>
      </header>

      <div className="flex flex-col gap-3">
        {ORDER.map((m) => {
          const meta = MODE_META[m];
          return (
            <button
              key={m}
              onClick={() => onPick(m)}
              className="group flex items-center gap-4 rounded-2xl bg-neutral-900 border border-neutral-800 p-4 text-left active:scale-[0.98] transition hover:border-neutral-600"
            >
              <span className="text-3xl">{meta.emoji}</span>
              <span className="flex-1">
                <span className="block text-lg font-bold">{meta.name}</span>
                <span className="block text-sm text-neutral-400">
                  {meta.tagline}
                </span>
              </span>
              <span className="text-neutral-600 group-hover:text-neutral-300 text-2xl">
                ›
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-auto pt-8 text-center text-xs text-neutral-600">
        Mantené la pantalla encendida durante el WOD 💪
      </p>
    </main>
  );
}
