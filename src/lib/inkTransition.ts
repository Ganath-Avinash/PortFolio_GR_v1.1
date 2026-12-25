/**
 * Ink-splash theme transition (no libraries, no assets).
 * Uses the View Transitions API; falls back to an instant switch when the
 * browser lacks it or the user prefers reduced motion.
 */
import { flushSync } from "react-dom";

const DURATION = 1000;
const FRAMES = 36;

// Smooth value noise, then layered (fbm)
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const fbm = (x: number, y: number) =>
  noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;

type InkData = {
  field: Float32Array;
  nx: number;
  ny: number;
  step: number;
  min: number;
  max: number;
};

// Every grid point gets the "time" at which ink reaches it: right side first, distorted by warped noise
function inkField(w: number, h: number): InkData {
  const step = Math.max(12, Math.sqrt((w * h) / 5000));
  const nx = Math.ceil(w / step) + 3, ny = Math.ceil(h / step) + 3;
  const field = new Float32Array(nx * ny), seed = Math.random() * 100;
  let min = Infinity, max = -Infinity;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = (i - 1) * step, y = (j - 1) * step, s = 220;
      const qx = fbm(x / s + seed, y / s), qy = fbm(x / s, y / s + seed + 9);
      const n = fbm(x / s + 2.6 * qx, y / s + 2.6 * qy);
      const t = 1 - x / w + (n - 0.5) * 1.25 + (noise(x / 40 + seed, y / 40) - 0.5) * 0.05;
      field[j * nx + i] = t;
      if (t < min) min = t;
      if (t > max) max = t;
    }
  }
  return { field, nx, ny, step, min, max };
}

// Marching squares: outline of everything the ink has reached at time `level`
function inkPath({ field, nx, ny, step }: InkData, level: number) {
  // outer ring counts as "not reached", so every outline closes
  const val = (i: number, j: number) =>
    i === 0 || j === 0 || i === nx - 1 || j === ny - 1 ? 1 : field[j * nx + i] - level;
  const points = new Map<number, [number, number]>();
  const links = new Map<number, number[]>();
  const edge = (i: number, j: number, vertical: number) => {
    const key = (j * nx + i) * 2 + vertical;
    if (!points.has(key)) {
      const a = val(i, j), b = vertical ? val(i, j + 1) : val(i + 1, j), f = a / (a - b);
      points.set(key, [(i - 1 + (vertical ? 0 : f)) * step, (j - 1 + (vertical ? f : 0)) * step]);
      links.set(key, []);
    }
    return key;
  };
  const join = (a: number, b: number) => {
    links.get(a)!.push(b);
    links.get(b)!.push(a);
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = val(i, j) < 0, b = val(i + 1, j) < 0, c = val(i + 1, j + 1) < 0, d = val(i, j + 1) < 0;
      const hit: number[] = [];
      if (a !== b) hit.push(edge(i, j, 0));
      if (b !== c) hit.push(edge(i + 1, j, 1));
      if (c !== d) hit.push(edge(i, j + 1, 0));
      if (d !== a) hit.push(edge(i, j, 1));
      if (hit.length === 2) join(hit[0], hit[1]);
      else if (hit.length === 4) {
        join(hit[0], hit[1]);
        join(hit[2], hit[3]);
      }
    }
  }
  let d = "";
  const seen = new Set<number>();
  for (const start of points.keys()) {
    if (seen.has(start)) continue;
    let prev: number | null = null;
    let cur: number | undefined = start;
    let part = "M";
    while (cur !== undefined && !seen.has(cur)) {
      seen.add(cur);
      const [x, y] = points.get(cur)!;
      part += x.toFixed(1) + " " + y.toFixed(1) + " ";
      const pair = links.get(cur)! as unknown as number[];
      const p: number = pair[0];
      const q: number = pair[1];
      const next: number | undefined = p === prev ? q : p;
      prev = cur;
      cur = next;
    }
    d += part + "Z";
  }
  return d || "M0 0Z";
}

let busy = false;

/**
 * Switch theme with the ink splash. `apply` must set the new theme (e.g. next-themes setTheme).
 * The `dark` class is also toggled directly so the new snapshot is correct immediately.
 */
export async function inkThemeTransition(next: "light" | "dark", apply: (t: "light" | "dark") => void) {
  const root = document.documentElement;
  const commit = () => {
    flushSync(() => apply(next));
    root.classList.toggle("dark", next === "dark");
  };

  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
  if (busy) return;
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply(next);
    return;
  }

  busy = true;
  const data = inkField(window.innerWidth, window.innerHeight);
  const frames = Array.from({ length: FRAMES + 1 }, (_, k) => {
    const p = k / FRAMES, eased = p * p * (3 - 2 * p);
    const level = data.min - 0.01 + eased * (data.max - data.min + 0.02);
    return { clipPath: `path(evenodd, "${inkPath(data, level)}")`, offset: p };
  });

  // Hide the new theme until the first ink frame is applied, and stop CSS colour
  // transitions (body has transition-colors) from leaking into the snapshots.
  const hold = document.head.appendChild(document.createElement("style"));
  hold.textContent =
    "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}" +
    "::view-transition-new(root){clip-path:inset(0 0 0 100%)}" +
    "::view-transition{pointer-events:none}" +
    "*,*::before,*::after{transition:none!important}";
  try {
    const transition = doc.startViewTransition(commit);
    await transition.ready;
    root.animate(frames as unknown as Keyframe[], {
      duration: DURATION,
      easing: "linear",
      fill: "forwards",
      pseudoElement: "::view-transition-new(root)",
    } as KeyframeAnimationOptions);
    await transition.finished;
  } catch {
    apply(next);
  } finally {
    hold.remove();
    busy = false;
  }
}
