# Functional Timer ⏱️

Timer para entrenamiento funcional, pensado como **PWA para el celular**.
Soporta los modos más usados de CrossFit / funcional:

| Modo | Qué hace |
|------|----------|
| 🔁 **AMRAP** | Cuenta atrás fija (ej. 20 min): hacés tantas rondas como puedas. |
| ⏱️ **EMOM** | Cada intervalo (por defecto 1 min) arranca una ronda nueva. |
| ⚡ **Tabata / Intervalos** | Ciclos de trabajo/descanso por rondas y series (ej. 20s on / 10s off × 8). |
| 🏁 **For Time** | Cronómetro ascendente con tope opcional. |
| ⏳ **Cuenta atrás** | Temporizador simple. |

## Características

- **Beeps de audio**: 3-2-1 antes de cada cambio, tono de arranque, tono de descanso y final.
- **Wake Lock**: la pantalla no se apaga mientras corre el timer.
- **Motor preciso**: usa `performance.now()` con offsets acumulados, así no acumula drift aunque el navegador limite la pestaña.
- **Offline**: service worker + manifest → instalable y funciona sin conexión.
- **Recuerda tu config** por modo (localStorage).

## Desarrollo

```bash
npm run dev      # http://localhost:3000
npm run build    # build de producción
npm start        # sirve el build
```

## Instalar en el celular

1. Servila en HTTPS (ej. desplegada en Vercel) o entrá desde el móvil a tu IP local.
2. En el navegador: menú → **"Agregar a pantalla de inicio"**.
3. Se abre a pantalla completa, sin barra del navegador.

> El PWA necesita HTTPS para instalarse (excepto en `localhost`). Para probar en
> el celular en la misma red, lo más simple es desplegar en Vercel.

## Estructura

```
src/
  app/            layout + page (orquestador de pantallas)
  components/     HomeScreen · ConfigScreen · RunScreen
  lib/
    types.ts          modelos y defaults por modo
    buildSegments.ts  config → secuencia de segmentos
    useEngine.ts      motor del timer (rAF + cues de audio)
    audio.ts          beeps con Web Audio API
    useWakeLock.ts    mantiene la pantalla encendida
public/
  manifest.json · sw.js · icon.svg · icon-{192,512}.png
scripts/
  gen-icons.mjs   genera los PNG del ícono (sin dependencias)
```

## Ideas para más adelante

- Vibración (Vibration API) además del sonido.
- Guardar resultados / historial de WODs.
- Secuencias encadenadas (ej. warmup → AMRAP → cooldown).
- Sonidos personalizables y modo "voz" que cante las rondas.
