export type Mode = "amrap" | "emom" | "tabata" | "fortime" | "countdown";

export interface TimerConfig {
  mode: Mode;
  prepTime: number; // segundos de preparación inicial
  // amrap / countdown / fortime
  minutes: number;
  seconds: number;
  capMinutes: number; // For Time: tope opcional (0 = sin tope)
  // emom
  emomRounds: number;
  emomIntervalSec: number;
  emomMovements: string[];
  // tabata / intervalos
  workSec: number;
  restSec: number;
  rounds: number;
  sets: number;
  restBetweenSets: number;
}

export type SegmentKind = "prep" | "work" | "rest";

export interface SegmentSpec {
  id: string;
  label: string;
  duration: number; // segundos; 0 = abierto (cuenta hacia arriba sin tope)
  kind: SegmentKind;
  countUp?: boolean;
  roundInfo?: string; // ej. "3/8"
}

export const MODE_META: Record<
  Mode,
  { name: string; tagline: string; emoji: string }
> = {
  amrap: {
    name: "AMRAP",
    tagline: "As Many Rounds As Possible",
    emoji: "🔁",
  },
  emom: {
    name: "EMOM",
    tagline: "Every Minute On the Minute",
    emoji: "⏱️",
  },
  tabata: {
    name: "Tabata / Intervalos",
    tagline: "Trabajo / descanso por rondas",
    emoji: "⚡",
  },
  fortime: {
    name: "For Time",
    tagline: "Cronómetro ascendente (con tope opcional)",
    emoji: "🏁",
  },
  countdown: {
    name: "Cuenta atrás",
    tagline: "Temporizador simple",
    emoji: "⏳",
  },
};

export function defaultConfig(mode: Mode): TimerConfig {
  return {
    mode,
    prepTime: 10,
    minutes: mode === "amrap" ? 20 : 5,
    seconds: 0,
    capMinutes: 0,
    emomRounds: 10,
    emomIntervalSec: 60,
    emomMovements: [],
    workSec: 20,
    restSec: 10,
    rounds: 8,
    sets: 1,
    restBetweenSets: 60,
  };
}
