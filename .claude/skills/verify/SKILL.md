---
name: verify
description: How to run and visually verify this portfolio (Next.js + WebGL narrative) end-to-end.
---

# Verificar el portfolio

## Levantar

- `npm run dev` → http://localhost:3000. Ojo: suele haber ya un dev server del usuario corriendo en el 3000 (mismo directorio, hot reload) — usarlo en vez de levantar otro; un segundo `next dev` falla con "Another next dev server is already running".
- `npm run build` compila estático sin red.

## Manejar la superficie (GUI headless)

- Playwright 1.61 está disponible vía npx y hay un Chromium en `%LOCALAPPDATA%\ms-playwright` (WebGL funciona headless; las partículas se renderizan).
- El módulo `playwright` NO está en node_modules del proyecto: instalarlo en el scratchpad (`npm i playwright@<versión npx>`) y correr el script desde ahí.

## Flujo a conducir

1. Cargar la página → preloader cuenta → aparece el botón **Entrar** (hard timeout 4.5s lo garantiza aunque algo falle).
2. Click en Entrar → el nombre se ensambla en partículas (~2.4s); footer (GitHub, LinkedIn) y los 5 LEDs de acto (borde derecho, centrados — `ActLeds`, `aria-current="step"` en el activo) aparecen con fade. No hay header ni contador numérico.
3. Scroll: **una muesca de rueda = un step** (Lenis Snap intercepta wheel; los deltas de inercia se filtran por envolvente — esperar ~1.5s entre muescas). 10 steps no uniformes (ver `narrative.data.ts`): FELIPE DENZA (1) → VISIÓN (1) → STACK (1, con lista de capas abajo) → EXPERIENCIA (1 palabra + 4 cards apiladas con glow animado por proyecto, una por muesca) → HABLEMOS (2, con botón "Volver arriba"). El LED del acto activo se enciende en rojo.
4. Reduced motion (`reducedMotion: "reduce"` en el context): scroll nativo sin snap, palabras aparecen sin scatter; `window.scrollTo(0, bottom)` debe mostrar HABLEMOS con su LED (el 5º) encendido.

## Gotchas

- El badge "N" de Next dev tools abajo a la derecha es solo de dev, ignorarlo.
- El orbe del cursor custom queda donde fue el último click/movimiento y deforma las letras cercanas (efecto líquido intencional).
- Capturar `console`/`pageerror`: el canvas falla silencioso si WebGL no levanta.
