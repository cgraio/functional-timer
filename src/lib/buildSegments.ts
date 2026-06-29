import { SegmentSpec, TimerConfig } from "./types";

/** Convierte una configuración en la secuencia de segmentos que reproduce el motor. */
export function buildSegments(cfg: TimerConfig): SegmentSpec[] {
  const segs: SegmentSpec[] = [];

  if (cfg.prepTime > 0) {
    segs.push({
      id: "prep",
      label: "PREPÁRATE",
      duration: cfg.prepTime,
      kind: "prep",
    });
  }

  switch (cfg.mode) {
    case "amrap":
      segs.push({
        id: "amrap",
        label: "AMRAP",
        duration: cfg.minutes * 60 + cfg.seconds,
        kind: "work",
      });
      break;

    case "countdown":
      segs.push({
        id: "countdown",
        label: "CUENTA ATRÁS",
        duration: cfg.minutes * 60 + cfg.seconds,
        kind: "work",
      });
      break;

    case "fortime":
      segs.push({
        id: "fortime",
        label: "FOR TIME",
        duration: cfg.capMinutes > 0 ? cfg.capMinutes * 60 : 0,
        kind: "work",
        countUp: true,
      });
      break;

    case "emom":
      for (let i = 0; i < cfg.emomRounds; i++) {
        const move = cfg.emomMovements[i]?.trim();
        segs.push({
          id: `emom-${i}`,
          label: move ? move.toUpperCase() : `MINUTO ${i + 1}`,
          duration: cfg.emomIntervalSec,
          kind: "work",
          roundInfo: `${i + 1}/${cfg.emomRounds}`,
        });
      }
      break;

    case "tabata":
      for (let s = 0; s < cfg.sets; s++) {
        for (let r = 0; r < cfg.rounds; r++) {
          segs.push({
            id: `work-${s}-${r}`,
            label: "TRABAJO",
            duration: cfg.workSec,
            kind: "work",
            roundInfo: `${r + 1}/${cfg.rounds}`,
          });

          const isLastRoundOfSet = r === cfg.rounds - 1;
          const isLastSet = s === cfg.sets - 1;

          if (isLastRoundOfSet) {
            if (!isLastSet && cfg.restBetweenSets > 0) {
              segs.push({
                id: `setrest-${s}`,
                label: "DESCANSO SERIE",
                duration: cfg.restBetweenSets,
                kind: "rest",
              });
            }
          } else if (cfg.restSec > 0) {
            segs.push({
              id: `rest-${s}-${r}`,
              label: "DESCANSO",
              duration: cfg.restSec,
              kind: "rest",
              roundInfo: `${r + 1}/${cfg.rounds}`,
            });
          }
        }
      }
      break;
  }

  return segs;
}

/** Duración total en segundos; null si es abierta (For Time sin tope). */
export function totalDuration(segs: SegmentSpec[]): number | null {
  let sum = 0;
  for (const s of segs) {
    if (s.duration === 0) return null;
    sum += s.duration;
  }
  return sum;
}
