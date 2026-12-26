"use client";

import { useEffect, useRef } from "react";
import { loadOf, onFrame } from "@/lib/system";

/* The name, built from small squares. Each flash is one request. While the
   system is healthy every square holds its place; as it fails they let go
   and drop, and as the backlog drains they climb back. The real heading
   stays in the page and shows until the squares are ready. */
export function NameField({ lines }: { lines: string[] }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const h1 = heading.current;
    const cv = canvas.current;
    const box = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!h1 || !cv || !box || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = { x: -9999, y: -9999 };
    let n = 0;
    let gap = 6;
    let width = 0;
    let height = 0;
    let health = 1;
    let due = 0;
    let gone = false;
    // home x/y, position, velocity, grip (which health it lets go at), flash
    let hx = new Float32Array(0);
    let hy = hx, x = hx, y = hx, vx = hx, vy = hx, grip = hx, lit = hx;

    const build = () => {
      const b = box.getBoundingClientRect();
      if (!b.width) return;
      width = b.width;
      height = b.height;
      const d = Math.min(2, devicePixelRatio || 1);
      cv.width = width * d;
      cv.height = height * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const css = getComputedStyle(h1);
      const size = parseFloat(css.fontSize);
      gap = Math.max(2.5, size / 52);
      o.font = `800 expanded ${size}px ${css.fontFamily}`;
      o.textBaseline = "alphabetic";
      for (const span of h1.querySelectorAll("span")) {
        const r = span.getBoundingClientRect();
        const text = (span.textContent ?? "").trim().toUpperCase();
        const m = o.measureText(text);
        // scaled to the real text, in case a browser ignores "expanded"
        o.save();
        o.translate(
          r.left - b.left,
          r.top - b.top + (r.height + m.actualBoundingBoxAscent) / 2,
        );
        o.scale(r.width / m.width, 1);
        o.fillText(text, 0, 0);
        o.restore();
      }
      const px = o.getImageData(0, 0, off.width, off.height).data;
      const homes: number[] = [];
      for (let gy = gap / 2; gy < off.height; gy += gap)
        for (let gx = gap / 2; gx < off.width; gx += gap)
          if (px[((gy | 0) * off.width + (gx | 0)) * 4 + 3] > 127) homes.push(gx, gy);

      n = homes.length / 2;
      [hx, hy, x, y, vx, vy, grip, lit] = Array.from({ length: 8 }, () => new Float32Array(n));
      for (let i = 0; i < n; i++) {
        x[i] = hx[i] = homes[i * 2];
        y[i] = hy[i] = homes[i * 2 + 1];
        grip[i] = Math.random();
      }
      h1.style.opacity = "0";
    };

    const stop = onFrame(box, (sim, _faults, dt) => {
      if (!n) return;
      const load = loadOf(sim);
      const target = sim.downAt !== null && sim.failing > 0.05 ? 0 : 1 - load * 0.6;
      health += (target - health) * Math.min(1, dt * 2.5);

      const moving = !still.matches;
      if (moving)
        for (due += sim.rps * dt; due >= 1; due--) lit[(Math.random() * n) | 0] = 1;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#2b0710";
      const s = gap * 0.84;
      const shake = load * gap * 0.5;
      for (let i = 0; i < n; i++) {
        const held = grip[i] <= health;
        if (!moving) {
          // no motion: squares that let go are simply missing
          if (held) ctx.fillRect(hx[i] - s / 2, hy[i] - s / 2, s, s);
          continue;
        }
        if (held) {
          const dx = x[i] - mouse.x;
          const dy = y[i] - mouse.y;
          const near = dx * dx + dy * dy;
          if (near < 8100) {
            const dist = Math.sqrt(near) || 1;
            const push = (1 - dist / 90) * 2600 * dt;
            vx[i] += (dx / dist) * push;
            vy[i] += (dy / dist) * push;
          }
          vx[i] += (hx[i] - x[i]) * 60 * dt;
          vy[i] += (hy[i] - y[i]) * 60 * dt;
          const drag = Math.exp(-9 * dt);
          vx[i] *= drag;
          vy[i] *= drag;
        } else {
          vy[i] += 1500 * dt;
          const floor = height - gap * (0.5 + ((grip[i] * 997) % 1) * 11);
          if (y[i] >= floor && vy[i] > 0) {
            y[i] = floor;
            vy[i] *= -0.3;
            vx[i] = vx[i] * 0.6 + (Math.random() - 0.5) * Math.abs(vy[i]);
          }
        }
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        const j = held ? shake : 0;
        const px = x[i] - s / 2 + (j && (Math.random() - 0.5) * j);
        const py = y[i] - s / 2;
        if (lit[i] > 0) {
          lit[i] -= dt * 1.6;
          const big = s * (1 + Math.max(0, lit[i]) * 0.5);
          ctx.fillStyle = "#fff";
          ctx.fillRect(px - (big - s) / 2, py - (big - s) / 2, big, big);
          ctx.fillStyle = "#2b0710";
        } else ctx.fillRect(px, py, s, s);
      }
    });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = box.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };
    const leave = () => {
      mouse.x = mouse.y = -9999;
    };
    const ro = new ResizeObserver(build);
    document.fonts.ready.then(() => {
      if (!gone) ro.observe(box);
    });
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      gone = true;
      stop();
      ro.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="relative flex flex-1 items-center overflow-hidden px-4 md:px-8">
      <h1
        ref={heading}
        className="display text-[min(24.5vw,34svh)] leading-[0.8] uppercase"
      >
        {lines.map((l, i) => (
          <span key={l} className="block w-max">
            {l}
            {i < lines.length - 1 ? " " : ""}
          </span>
        ))}
      </h1>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
