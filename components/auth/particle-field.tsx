"use client";

import { useEffect, useRef } from "react";

/**
 * ParticleField — "constellation" background.
 *
 * Pure canvas 2D + math. No libraries, no React state per frame.
 * Client component: touches window/canvas, so it never runs on the server.
 *
 * Cost control:
 *  1. Positions/velocities live in Float32Arrays (no object churn, cache friendly).
 *  2. Neighbour lookup uses a uniform grid with cell size = linkDist, so each
 *     particle only tests ~5 cells instead of all N. O(N·k) instead of O(N²).
 *  3. Distances are compared squared — no Math.sqrt in the hot loop.
 *  4. Lines are bucketed by strength and drawn as a few batched paths instead of
 *     one stroke() per pair.
 */

export interface ParticleFieldOptions {
  /** Particles per CSS pixel². */
  density?: number;
  /** Hard ceiling so large screens stay cheap. */
  maxCount?: number;
  /** Distance in px at which a line first appears. */
  linkDist?: number;
  /** Px per frame at 60fps. */
  speed?: number;
  dotRadius?: number;
  /** Line strength levels. 6 is visually indistinguishable from 60. */
  buckets?: number;
  /** Base colour as "r, g, b" — alpha is applied separately. */
  rgb?: string;
  /**
   * Multi-colour variant of `rgb`: each particle is assigned one entry at seed
   * time and keeps it for life. Lines take the colour of their first endpoint.
   * Falls back to `[rgb]` when omitted.
   */
  palette?: string[];
  /** Peak line opacity at zero distance. */
  maxLineAlpha?: number;
  dotAlpha?: number;
}

export interface ParticleFieldProps {
  className?: string;
  style?: React.CSSProperties;
  options?: ParticleFieldOptions;
  /**
   * "fixed" pins it to the viewport — use this when mounting in layout.tsx.
   * "absolute" fills the nearest positioned ancestor.
   */
  position?: "fixed" | "absolute";
}

type Required_<T> = { [K in keyof T]-?: T[K] };

// `palette` is resolved separately into a plain string[] before the effect runs,
// so it never travels inside the scalar options bag.
type ResolvedOptions = Required_<Omit<ParticleFieldOptions, "palette">>;

const DEFAULTS: ResolvedOptions = {
  density: 0.00009,
  maxCount: 180,
  linkDist: 130,
  speed: 0.22,
  dotRadius: 1.5,
  buckets: 6,
  rgb: "148, 163, 184",
  maxLineAlpha: 0.55,
  dotAlpha: 0.8,
};

// Only half the neighbourhood, so every pair is visited exactly once.
const NEIGHBOURS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

export default function ParticleField({
  className,
  style,
  options,
  position = "fixed",
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Destructured down to primitives so the effect has a stable dependency list.
  // Depending on `options` directly would rebuild the whole system every render,
  // since an inline object literal is a new reference each time.
  const {
    density = DEFAULTS.density,
    maxCount = DEFAULTS.maxCount,
    linkDist = DEFAULTS.linkDist,
    speed = DEFAULTS.speed,
    dotRadius = DEFAULTS.dotRadius,
    buckets: bucketCount = DEFAULTS.buckets,
    rgb = DEFAULTS.rgb,
    maxLineAlpha = DEFAULTS.maxLineAlpha,
    dotAlpha = DEFAULTS.dotAlpha,
  } = options ?? {};

  // Same reasoning, one step further: an inline `palette={[...]}` literal is a
  // new array every render, so it can't be a dependency directly. Collapsing it
  // to a single string and re-splitting inside the effect keeps the dep list
  // primitive, and the system only rebuilds when the colours actually change.
  const paletteKey = (options?.palette?.length ? options.palette : [rgb]).join("|");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const o: ResolvedOptions = {
      density,
      maxCount,
      linkDist,
      speed,
      dotRadius,
      buckets: bucketCount,
      rgb,
      maxLineAlpha,
      dotAlpha,
    };

    const colors = paletteKey.split("|");
    const nColors = colors.length;

    const R = o.linkDist;
    const R2 = R * R;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The dPR at mount is the reference for "unzoomed", so the tuned option
    // defaults keep meaning CSS px at the zoom level the page loaded at.
    const baseDpr = window.devicePixelRatio || 1;

    // ---- particle storage -------------------------------------------------
    let n = 0;
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let ci = new Uint8Array(0); // palette index, fixed for a particle's lifetime

    // ---- uniform grid (counting sort, allocation-free per frame) ----------
    let cols = 0;
    let rows = 0;
    let cellCount = new Int32Array(0); // items per cell
    let cellStart = new Int32Array(0); // prefix sums, length cells + 1
    let cellItems = new Int32Array(0); // particle indices, grouped by cell
    let cursor = new Int32Array(0);

    // ---- line batching ----------------------------------------------------
    // Indexed [colour][strength], flattened: colour * o.buckets + bucket.
    const buckets: number[][] = Array.from(
      { length: nColors * o.buckets },
      () => [],
    );

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;

    function seed(): void {
      const target = Math.min(o.maxCount, Math.round(w * h * o.density));
      const prev = n;
      n = Math.max(12, target);

      const npx = new Float32Array(n);
      const npy = new Float32Array(n);
      const nvx = new Float32Array(n);
      const nvy = new Float32Array(n);
      const nci = new Uint8Array(n);

      // keep existing particles so a resize doesn't restart the animation
      const keep = Math.min(prev, n);
      for (let i = 0; i < keep; i++) {
        npx[i] = Math.min(px[i], w);
        npy[i] = Math.min(py[i], h);
        nvx[i] = vx[i];
        nvy[i] = vy[i];
        nci[i] = ci[i]; // carry the colour too, or a resize recolours the field
      }
      for (let i = keep; i < n; i++) {
        npx[i] = Math.random() * w;
        npy[i] = Math.random() * h;
        const a = Math.random() * Math.PI * 2;
        const s = o.speed * (0.5 + Math.random()); // speed variation reads as depth
        nvx[i] = Math.cos(a) * s;
        nvy[i] = Math.sin(a) * s;
        nci[i] = (Math.random() * nColors) | 0;
      }

      px = npx;
      py = npy;
      vx = nvx;
      vy = nvy;
      ci = nci;
      cellItems = new Int32Array(n);
    }

    function resize(): void {
      const rect = canvas!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Zoom-invariant working space. Browser zoom shrinks the CSS viewport and
      // raises devicePixelRatio by the same factor, so their ratio *is* the zoom
      // level and rect.width * zoom is constant across it. Everything the
      // simulation derives from w/h — particle count, link distance, dot radius,
      // speed — therefore holds its apparent size while the page zooms around it.
      const zoom = dpr / baseDpr;
      w = rect.width * zoom;
      h = rect.height * zoom;
      if (w === 0 || h === 0) return;

      // Backing store still caps at 2x: 3x costs 2.25x the fill rate for no
      // visible gain. Capping here rather than in `zoom` keeps the cap a pure
      // sharpness trade-off — it can no longer leak into the layout.
      const render = Math.min(dpr, 2);
      canvas!.width = Math.round(rect.width * render);
      canvas!.height = Math.round(rect.height * render);
      ctx!.setTransform(render / zoom, 0, 0, render / zoom, 0, 0);

      cols = Math.max(1, Math.ceil(w / R));
      rows = Math.max(1, Math.ceil(h / R));
      const cells = cols * rows;
      cellCount = new Int32Array(cells);
      cellStart = new Int32Array(cells + 1);
      cursor = new Int32Array(cells);

      seed();
      if (reduced) {
        buildGrid();
        collectLines();
        draw(); // one static frame, then stop
      }
    }

    function step(): void {
      for (let i = 0; i < n; i++) {
        let x = px[i] + vx[i];
        let y = py[i] + vy[i];
        // bounce, not wrap — wrapping makes lines snap across the screen
        if (x < 0) {
          x = -x;
          vx[i] = -vx[i];
        } else if (x > w) {
          x = w - (x - w);
          vx[i] = -vx[i];
        }
        if (y < 0) {
          y = -y;
          vy[i] = -vy[i];
        } else if (y > h) {
          y = h - (y - h);
          vy[i] = -vy[i];
        }
        px[i] = x;
        py[i] = y;
      }
    }

    function cellOf(i: number): number {
      const cx = Math.min(cols - 1, (px[i] / R) | 0);
      const cy = Math.min(rows - 1, (py[i] / R) | 0);
      return cy * cols + cx;
    }

    function buildGrid(): void {
      cellCount.fill(0);
      for (let i = 0; i < n; i++) cellCount[cellOf(i)]++;

      let sum = 0;
      for (let c = 0; c < cellCount.length; c++) {
        cellStart[c] = sum;
        cursor[c] = sum;
        sum += cellCount[c];
      }
      cellStart[cellCount.length] = sum;

      for (let i = 0; i < n; i++) cellItems[cursor[cellOf(i)]++] = i;
    }

    function test(i: number, j: number): void {
      const dx = px[i] - px[j];
      const dy = py[i] - py[j];
      const d2 = dx * dx + dy * dy;
      if (d2 >= R2) return;
      // strength 1 = touching, 0 = at the link radius. No sqrt needed.
      const t = 1 - d2 / R2;
      const b = Math.min(o.buckets - 1, (t * o.buckets) | 0);
      // the line inherits i's colour; which endpoint wins is arbitrary but stable
      buckets[ci[i] * o.buckets + b].push(px[i], py[i], px[j], py[j]);
    }

    function collectLines(): void {
      for (let b = 0; b < buckets.length; b++) buckets[b].length = 0;

      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const c = cy * cols + cx;
          const s = cellStart[c];
          const e = cellStart[c + 1];

          // pairs inside this cell
          for (let a = s; a < e; a++) {
            const i = cellItems[a];
            for (let b = a + 1; b < e; b++) test(i, cellItems[b]);
          }
          // pairs with forward neighbours
          for (let k = 0; k < NEIGHBOURS.length; k++) {
            const nx = cx + NEIGHBOURS[k][0];
            const ny = cy + NEIGHBOURS[k][1];
            if (nx < 0 || nx >= cols || ny >= rows) continue;
            const nc = ny * cols + nx;
            const ns = cellStart[nc];
            const ne = cellStart[nc + 1];
            for (let a = s; a < e; a++) {
              const i = cellItems[a];
              for (let b = ns; b < ne; b++) test(i, cellItems[b]);
            }
          }
        }
      }
    }

    function draw(): void {
      const c = ctx!;
      c.clearRect(0, 0, w, h);

      // colour outermost so strokeStyle is set once per colour, not per bucket
      for (let col = 0; col < nColors; col++) {
        c.strokeStyle = `rgb(${colors[col]})`;
        const base = col * o.buckets;
        for (let b = 0; b < o.buckets; b++) {
          const seg = buckets[base + b];
          if (seg.length === 0) continue;
          const t = (b + 0.5) / o.buckets;
          c.globalAlpha = t * o.maxLineAlpha;
          c.lineWidth = 0.4 + t * 0.9; // closer => bolder
          c.beginPath();
          for (let p = 0; p < seg.length; p += 4) {
            c.moveTo(seg[p], seg[p + 1]);
            c.lineTo(seg[p + 2], seg[p + 3]);
          }
          c.stroke();
        }
      }

      c.globalAlpha = o.dotAlpha;
      for (let col = 0; col < nColors; col++) {
        c.fillStyle = `rgb(${colors[col]})`;
        c.beginPath();
        for (let i = 0; i < n; i++) {
          if (ci[i] !== col) continue;
          c.moveTo(px[i] + o.dotRadius, py[i]);
          c.arc(px[i], py[i], o.dotRadius, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.globalAlpha = 1;
    }

    function frame(): void {
      if (!running) return;
      step();
      buildGrid();
      collectLines();
      draw();
      raf = requestAnimationFrame(frame);
    }

    resize();
    if (!reduced) raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Desktop zoom already trips the ResizeObserver, since the CSS viewport
    // changes size with it. Dragging the window to a monitor with a different
    // dPR does not — this covers that. A dppx query only matches one exact
    // ratio, so it has to be re-armed after every change.
    let dprQuery: MediaQueryList | null = null;
    const onDprChange = (): void => {
      resize();
      armDprQuery();
    };
    function armDprQuery(): void {
      dprQuery?.removeEventListener("change", onDprChange);
      dprQuery = window.matchMedia(
        `(resolution: ${window.devicePixelRatio}dppx)`,
      );
      dprQuery.addEventListener("change", onDprChange);
    }
    armDprQuery();

    // don't burn cycles on a hidden tab
    const onVisibility = (): void => {
      if (reduced) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      dprQuery?.removeEventListener("change", onDprChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [
    density,
    maxCount,
    linkDist,
    speed,
    dotRadius,
    bucketCount,
    rgb,
    paletteKey,
    maxLineAlpha,
    dotAlpha,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position,
        inset: 0,
        width: "100vw",
        height: "100vh",
        display: "block",
        pointerEvents: "none",
        zIndex: -1,
        ...style,
      }}
    />
  );
}