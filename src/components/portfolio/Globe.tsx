"use client";

import createGlobe from "cobe";
import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

type City = { id: string; label: string; location: [number, number]; home?: boolean };

const CITIES: City[] = [
  { id: "chennai", label: "Chennai", location: [13.0827, 80.2707], home: true },
  { id: "tokyo", label: "Tokyo", location: [35.6762, 139.6503] },
  { id: "sydney", label: "Sydney", location: [-33.8688, 151.2093] },
  { id: "london", label: "London", location: [51.5072, -0.1276] },
  { id: "newyork", label: "New York", location: [40.7128, -74.006] },
  { id: "sanfrancisco", label: "San Francisco", location: [37.7749, -122.4194] },
];
const HOME = CITIES[0];

// Spinning globe. City names sit on the markers and fade out as the city turns to the back.
export default function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let phi = 4.2;
    let dragging = false;
    let lastX = 0;
    let frame = 0;
    const size = () => canvas.offsetWidth;

    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: size() * 2,
      height: size() * 2,
      phi,
      theta: 0.25,
      dark: isDark ? 1 : 0,
      diffuse: isDark ? 1.4 : 1.1,
      mapSamples: 16000,
      mapBrightness: isDark ? 6 : 5,
      baseColor: isDark ? [0.1, 0.09, 0.16] : [1, 1, 1],
      markerColor: isDark ? [0.62, 0.52, 1] : [0.42, 0.2, 0.9],
      glowColor: isDark ? [0.3, 0.18, 0.85] : [0.82, 0.78, 0.98],
      markers: CITIES.map((c) => ({ id: c.id, location: c.location, size: c.home ? 0.08 : 0.05 })),
      arcs: CITIES.slice(1).map((c) => ({ id: `chennai-${c.id}`, from: HOME.location, to: c.location })),
      arcColor: isDark ? [0.62, 0.52, 1] : [0.42, 0.2, 0.9],
      arcWidth: 0.5,
      arcHeight: 0.25,
      markerElevation: 0.02,
    });

    // Only draw while the globe is on screen: no GPU work for a canvas nobody can see.
    let visible = true;
    const tick = () => {
      frame = 0;
      if (!visible) return;
      if (!dragging && !reduce && !document.hidden) phi += 0.004;
      globe.update({ phi, width: size() * 2, height: size() * 2 });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    watcher.observe(canvas);

    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => { if (!dragging) return; phi += (e.clientX - lastX) / 120; lastX = e.clientX; };
    const up = () => { dragging = false; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      globe.destroy();
    };
  }, [isDark]);

  const labelCss = CITIES.map(
    (c) => `
    .globe-label-${c.id} { position-anchor: --cobe-${c.id}; bottom: anchor(top); left: anchor(center);
      opacity: var(--cobe-visible-${c.id}, 0); filter: blur(calc((1 - var(--cobe-visible-${c.id}, 0)) * 6px)); }`
  ).join("\n");

  return (
    <figure className="w-full">
      <style>{`
        .globe-label { position: absolute; translate: -50% -6px; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600;
          white-space: nowrap; pointer-events: none; transition: opacity .3s, filter .3s; background: #7c6cf5; color: #fff; }
        .dark .globe-label { background: #9b8cff; color: #1a1330; }
        ${labelCss}
      `}</style>
      <div className="relative mx-auto aspect-square w-full max-w-[520px]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A rotating globe with Chennai, India marked, where Ganath is based"
          className="h-full w-full cursor-grab touch-pan-y"
          style={{ contain: "layout paint size" }}
        />
        {CITIES.map((c) => (
          <span key={c.id} aria-hidden="true" className={`globe-label globe-label-${c.id}`}>
            {c.label}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Based in Chennai, India. Drag to turn the globe.
      </figcaption>
    </figure>
  );
}
