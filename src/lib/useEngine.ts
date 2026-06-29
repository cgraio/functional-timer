"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SegmentSpec } from "./types";
import { Cue, playCue } from "./audio";

export type Status = "idle" | "running" | "paused" | "done";

export interface Snapshot {
  status: Status;
  segIndex: number;
  segRemaining: number; // segundos (segmento con cuenta atrás)
  segElapsed: number; // segundos transcurridos del segmento actual
  totalElapsed: number; // segundos desde el inicio (sin contar pausas)
}

const OPEN = Number.POSITIVE_INFINITY;

export function useEngine(segments: SegmentSpec[]) {
  // Offsets acumulados de inicio de cada segmento.
  const { offsets, total } = useMemo(() => {
    const offs: number[] = [];
    let acc = 0;
    let open = false;
    for (const s of segments) {
      offs.push(acc);
      if (s.duration === 0) {
        open = true;
        acc = OPEN;
      } else {
        acc += s.duration;
      }
    }
    return { offsets: offs, total: open ? OPEN : acc };
  }, [segments]);

  const [snap, setSnap] = useState<Snapshot>({
    status: "idle",
    segIndex: 0,
    segRemaining: segments[0]?.duration ?? 0,
    segElapsed: 0,
    totalElapsed: 0,
  });

  const startRef = useRef(0);
  const pausedAtRef = useRef(0);
  const pausedAccumRef = useRef(0);
  const rafRef = useRef(0);
  const tickRef = useRef<() => void>(() => {});
  // Estado previo para detectar transiciones y disparar beeps una sola vez.
  const prevRef = useRef({ seg: -1, remInt: -1, started: false });

  const stopLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  };

  const compute = useCallback(
    (elapsed: number): Snapshot & { ended: boolean } => {
      let idx = 0;
      while (idx < segments.length - 1 && elapsed >= offsets[idx + 1]) idx++;
      const seg = segments[idx];
      const segElapsed = Math.max(0, elapsed - offsets[idx]);
      const dur = seg?.duration ?? 0;
      const segRemaining = dur === 0 ? OPEN : Math.max(0, dur - segElapsed);
      const ended = total !== OPEN && elapsed >= total;
      return {
        status: "running",
        segIndex: idx,
        segRemaining,
        segElapsed,
        totalElapsed: elapsed,
        ended,
      };
    },
    [segments, offsets, total],
  );

  const tick = useCallback(() => {
    const now = performance.now();
    const elapsed = (now - startRef.current) / 1000 - pausedAccumRef.current;
    const s = compute(elapsed);

    // --- Detección de cues sonoros ---
    const prev = prevRef.current;
    const seg = segments[s.segIndex];
    if (!prev.started) {
      prev.started = true;
      prev.seg = s.segIndex;
      if (seg) playCue(seg.kind === "rest" ? "rest" : "go");
    } else if (s.segIndex !== prev.seg && !s.ended) {
      prev.seg = s.segIndex;
      prev.remInt = -1;
      if (seg) playCue(seg.kind === "rest" ? "rest" : "go");
    }
    // 3-2-1 antes de que termine un segmento con cuenta atrás
    if (s.segRemaining !== OPEN) {
      const remInt = Math.ceil(s.segRemaining - 0.001);
      if (remInt !== prev.remInt) {
        prev.remInt = remInt;
        if (remInt >= 1 && remInt <= 3) playCue("countdown");
      }
    }

    if (s.ended) {
      stopLoop();
      playCue("end");
      setSnap({
        status: "done",
        segIndex: segments.length - 1,
        segRemaining: 0,
        segElapsed: segments[segments.length - 1]?.duration ?? 0,
        totalElapsed: total === OPEN ? elapsed : total,
      });
      return;
    }

    setSnap({
      status: "running",
      segIndex: s.segIndex,
      segRemaining: s.segRemaining,
      segElapsed: s.segElapsed,
      totalElapsed: s.totalElapsed,
    });
    rafRef.current = requestAnimationFrame(() => tickRef.current());
  }, [compute, segments, total]);

  // Mantiene tickRef apuntando a la última versión del tick.
  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  const start = useCallback(() => {
    startRef.current = performance.now();
    pausedAccumRef.current = 0;
    prevRef.current = { seg: -1, remInt: -1, started: false };
    stopLoop();
    rafRef.current = requestAnimationFrame(() => tickRef.current());
  }, []);

  const pause = useCallback(() => {
    stopLoop();
    pausedAtRef.current = performance.now();
    setSnap((s) => ({ ...s, status: "paused" }));
  }, []);

  const resume = useCallback(() => {
    pausedAccumRef.current += (performance.now() - pausedAtRef.current) / 1000;
    rafRef.current = requestAnimationFrame(() => tickRef.current());
  }, []);

  const reset = useCallback(() => {
    stopLoop();
    prevRef.current = { seg: -1, remInt: -1, started: false };
    setSnap({
      status: "idle",
      segIndex: 0,
      segRemaining: segments[0]?.duration ?? 0,
      segElapsed: 0,
      totalElapsed: 0,
    });
  }, [segments]);

  // Salta al siguiente segmento ajustando el reloj.
  const skip = useCallback(() => {
    const nextIdx = snap.segIndex + 1;
    if (nextIdx >= segments.length) return;
    const targetElapsed = offsets[nextIdx];
    if (targetElapsed === OPEN) return;
    // Ajustamos pausedAccum para que el elapsed efectivo sea el inicio del próximo.
    const now = performance.now();
    const rawElapsed = (now - startRef.current) / 1000;
    pausedAccumRef.current = rawElapsed - targetElapsed;
    prevRef.current.remInt = -1;
  }, [snap.segIndex, segments.length, offsets]);

  useEffect(() => stopLoop, []);

  return { snap, total, start, pause, resume, reset, skip };
}

export function fmt(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds - 0.001));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function fmtUp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export type { Cue };
