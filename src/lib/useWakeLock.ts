"use client";

import { useCallback, useEffect, useRef } from "react";

interface WakeLockSentinelLike {
  release: () => Promise<void>;
  released: boolean;
  addEventListener: (t: string, cb: () => void) => void;
}

/** Mantiene la pantalla encendida mientras el timer corre. */
export function useWakeLock() {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const wantedRef = useRef(false);

  const request = useCallback(async () => {
    wantedRef.current = true;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;
    try {
      sentinelRef.current = await nav.wakeLock.request("screen");
    } catch {
      // Ignorado: puede fallar si la pestaña no está visible.
    }
  }, []);

  const release = useCallback(async () => {
    wantedRef.current = false;
    try {
      await sentinelRef.current?.release();
    } catch {
      /* noop */
    }
    sentinelRef.current = null;
  }, []);

  // Re-adquiere el lock al volver a la pestaña (el navegador lo suelta al ocultarla).
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && wantedRef.current) {
        void request();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [request]);

  return { request, release };
}
