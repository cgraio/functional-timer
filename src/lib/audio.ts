// Beeps con Web Audio API. Se crea/resume el contexto en un gesto del usuario
// (botón Empezar) para cumplir con las políticas de autoplay del navegador.

let ctx: AudioContext | null = null;

export type Cue = "countdown" | "go" | "rest" | "end";

export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, duration: number, when = 0, volume = 0.25) {
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCue(cue: Cue) {
  if (!ctx) return;
  switch (cue) {
    case "countdown": // pitido corto agudo (3-2-1)
      tone(880, 0.12);
      break;
    case "go": // pitido largo grave-agudo: ¡arrancá!
      tone(1320, 0.45, 0, 0.3);
      break;
    case "rest": // doble pitido suave
      tone(520, 0.18);
      tone(520, 0.18, 0.22);
      break;
    case "end": // secuencia descendente: terminó
      tone(880, 0.18, 0);
      tone(660, 0.18, 0.2);
      tone(440, 0.5, 0.4, 0.3);
      break;
  }
}
