"use client";

import { useEffect, useMemo, useState } from "react";
import { Mode, TimerConfig, defaultConfig } from "@/lib/types";
import { buildSegments } from "@/lib/buildSegments";
import { unlockAudio } from "@/lib/audio";
import { HomeScreen } from "@/components/HomeScreen";
import { ConfigScreen } from "@/components/ConfigScreen";
import { RunScreen } from "@/components/RunScreen";

type Screen = "home" | "config" | "run";

const LS_KEY = "ft.config";

export default function Page() {
  const [screen, setScreen] = useState<Screen>("home");
  const [config, setConfig] = useState<TimerConfig | null>(null);

  // Registra el service worker (PWA offline).
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const pickMode = (m: Mode) => {
    // Reutiliza la última config guardada de ese modo, si existe.
    let cfg = defaultConfig(m);
    try {
      const raw = localStorage.getItem(`${LS_KEY}.${m}`);
      if (raw) cfg = { ...cfg, ...JSON.parse(raw) };
    } catch {}
    setConfig(cfg);
    setScreen("config");
  };

  const startRun = () => {
    if (!config) return;
    try {
      localStorage.setItem(`${LS_KEY}.${config.mode}`, JSON.stringify(config));
    } catch {}
    unlockAudio(); // gesto del usuario: habilita el sonido
    setScreen("run");
  };

  const segments = useMemo(
    () => (config ? buildSegments(config) : []),
    [config],
  );

  if (screen === "run" && config) {
    return <RunScreen segments={segments} onExit={() => setScreen("home")} />;
  }

  if (screen === "config" && config) {
    return (
      <ConfigScreen
        config={config}
        setConfig={setConfig}
        onStart={startRun}
        onBack={() => setScreen("home")}
      />
    );
  }

  return <HomeScreen onPick={pickMode} />;
}
