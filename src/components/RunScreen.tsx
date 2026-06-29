"use client";

import { useEffect } from "react";
import { SegmentSpec, SegmentKind } from "@/lib/types";
import { fmt, fmtUp, useEngine } from "@/lib/useEngine";
import { useWakeLock } from "@/lib/useWakeLock";
import { unlockAudio } from "@/lib/audio";

const KIND_STYLE: Record<
  SegmentKind,
  { bg: string; text: string; accent: string }
> = {
  prep: { bg: "bg-amber-950", text: "text-amber-300", accent: "bg-amber-400" },
  work: {
    bg: "bg-emerald-950",
    text: "text-emerald-300",
    accent: "bg-emerald-400",
  },
  rest: { bg: "bg-sky-950", text: "text-sky-300", accent: "bg-sky-400" },
};

export function RunScreen({
  segments,
  onExit,
}: {
  segments: SegmentSpec[];
  onExit: () => void;
}) {
  const { snap, start, pause, resume, reset, skip } = useEngine(segments);
  const wakeLock = useWakeLock();

  // Arranca al montar (el gesto que nos trajo acá ya desbloqueó el audio).
  useEffect(() => {
    unlockAudio();
    void wakeLock.request();
    start();
    return () => {
      void wakeLock.release();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seg = segments[snap.segIndex];
  const kind: SegmentKind = snap.status === "done" ? "work" : (seg?.kind ?? "work");
  const style = KIND_STYLE[kind];
  const isDone = snap.status === "done";
  const isPaused = snap.status === "paused";
  const next = segments[snap.segIndex + 1];

  const bigTime = isDone
    ? "0:00"
    : seg?.countUp
      ? fmtUp(snap.segElapsed)
      : fmt(snap.segRemaining);

  // Progreso del segmento (0..1) para la barra superior.
  const segProgress =
    seg && seg.duration > 0 && !seg.countUp
      ? Math.min(1, snap.segElapsed / seg.duration)
      : seg?.countUp && seg.duration > 0
        ? Math.min(1, snap.segElapsed / seg.duration)
        : 0;

  return (
    <main
      className={`flex-1 flex flex-col transition-colors duration-300 ${
        isDone ? "bg-emerald-950" : style.bg
      }`}
    >
      {/* Barra de progreso del segmento */}
      <div className="h-1.5 w-full bg-black/30">
        <div
          className={`h-full ${style.accent} transition-[width] duration-100 ease-linear`}
          style={{ width: `${segProgress * 100}%` }}
        />
      </div>

      <div className="flex items-center justify-between px-5 pt-4">
        <button
          onClick={onExit}
          className="text-sm text-white/60 active:text-white"
        >
          ✕ Salir
        </button>
        <span className="tnum text-sm text-white/60">
          Total {fmtUp(snap.totalElapsed)}
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 text-center">
        {isDone ? (
          <>
            <div className="text-7xl mb-4">🏆</div>
            <div className="text-4xl font-black text-emerald-300">
              ¡TERMINASTE!
            </div>
            <div className="tnum mt-3 text-xl text-white/70">
              Tiempo total {fmtUp(snap.totalElapsed)}
            </div>
          </>
        ) : (
          <>
            <div
              className={`text-xl font-bold uppercase tracking-widest ${style.text}`}
            >
              {seg?.label}
            </div>
            {seg?.roundInfo && (
              <div className="mt-1 text-base text-white/50">
                Ronda {seg.roundInfo}
              </div>
            )}
            <div className="tnum mt-2 text-[26vw] sm:text-[14rem] leading-none font-black text-white tabular-nums">
              {bigTime}
            </div>
            {next && (
              <div className="mt-4 text-sm text-white/40">
                Sigue: <span className="text-white/70">{next.label}</span>
                {next.duration > 0 && ` · ${fmt(next.duration)}`}
              </div>
            )}
          </>
        )}
      </div>

      {/* Controles */}
      <div className="px-5 pb-6 grid grid-cols-3 gap-3">
        {isDone ? (
          <>
            <button
              onClick={onExit}
              className="col-span-1 rounded-2xl bg-white/10 py-4 font-bold active:scale-95"
            >
              Inicio
            </button>
            <button
              onClick={() => {
                reset();
                start();
              }}
              className="col-span-2 rounded-2xl bg-emerald-500 text-black text-lg font-black py-4 active:scale-95"
            >
              Repetir ↻
            </button>
          </>
        ) : (
          <>
            <button
              onClick={reset}
              className="rounded-2xl bg-white/10 py-4 font-bold active:scale-95"
            >
              Reiniciar
            </button>
            <button
              onClick={() => {
                if (isPaused) resume();
                else pause();
              }}
              className={`rounded-2xl text-lg font-black py-4 active:scale-95 ${
                isPaused ? "bg-emerald-500 text-black" : "bg-white text-black"
              }`}
            >
              {isPaused ? "Seguir ▶" : "Pausa ❚❚"}
            </button>
            <button
              onClick={skip}
              disabled={!next}
              className="rounded-2xl bg-white/10 py-4 font-bold active:scale-95 disabled:opacity-30"
            >
              Saltar »
            </button>
          </>
        )}
      </div>
    </main>
  );
}
