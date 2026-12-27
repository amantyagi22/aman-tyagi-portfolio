"use client";

import { useEffect, useRef } from "react";

/* A screen made of metal beads in 3D, each rising to a height. Whatever a
   scene draws on a small hidden canvas (one pixel per bead) becomes relief:
   brightness is height, red and gold stay red and gold. Beads ease towards
   their target, so one picture melts into the next. The slab tilts with the
   pointer and with the scroll, and the light follows the pointer. */

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number, still: boolean) => void;

const FINE = 2; // beads per scene unit, each way
const VERT = `#version 300 es
uniform sampler2D H; uniform vec2 grid, tilt; uniform float px, asp;
out float hgt, kind, slope;
void main(){
  ivec2 g=ivec2(gl_VertexID%int(grid.x),gl_VertexID/int(grid.x));
  vec4 s=texelFetch(H,g,0);
  float h=s.r*1.2;
  slope=2.*h-(texelFetch(H,max(g-ivec2(1,0),ivec2(0)),0).r+texelFetch(H,max(g-ivec2(0,1),ivec2(0)),0).r)*1.2;
  hgt=h; kind=s.g*255.;
  vec3 p=vec3(((float(g.x)+.5)/grid.x*2.-1.)*asp,1.-(float(g.y)+.5)/grid.y*2.,h*.2);
  float cx=cos(tilt.x),sx=sin(tilt.x),cy=cos(tilt.y),sy=sin(tilt.y);
  p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  float d=3.2-p.z;
  gl_Position=vec4(p.x*2.9/asp,p.y*2.9,-p.z*d,d);
  gl_PointSize=px*(.66+.5*h)*3.2/d;
}`;
const FRAG = `#version 300 es
precision highp float;
in float hgt, kind, slope; uniform vec3 L; out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.-1.; float r2=dot(q,q); if(r2>1.) discard;
  vec3 n=vec3(q.x,-q.y,sqrt(1.-r2));
  float dif=max(dot(n,L),0.), spec=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),40.);
  vec3 base=kind>1.5?vec3(1.,.74,.38):kind>.5?vec3(.92,.13,.15):vec3(.58,.66,.75);
  float lift=clamp(.10+.9*smoothstep(0.,1.,hgt)+slope*1.3,.05,1.5);
  vec3 c=base*(.16+.84*dif)*lift+spec*(.2+.8*hgt)*vec3(1.,.97,.92)+base*pow(1.-n.z,3.)*.3*hgt;
  float a=smoothstep(1.,.8,r2);
  o=vec4(c*a,a);
}`;

export function Geo({ draw, cols, rows, label }: { draw: Draw; cols: number; rows: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef(draw);
  const kick = useRef(() => {});
  useEffect(() => {
    scene.current = draw;
    kick.current();
  });

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    const prog = gl.createProgram()!;
    const sources = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const;
    for (const [type, text] of sources) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, text);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const u = Object.fromEntries(["grid", "tilt", "px", "asp", "L"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const [nx, ny] = [cols * FINE, rows * FINE];
    gl.uniform2f(u.grid, nx, ny);
    gl.uniform1f(u.asp, cols / rows);
    const src = document.createElement("canvas");
    src.width = nx;
    src.height = ny;
    const sc = src.getContext("2d", { willReadFrequently: true })!;
    const height = new Float32Array(nx * ny);
    const bytes = new Uint8Array(nx * ny * 4);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ptr = { x: -99, y: -99, down: -99, u: 0, v: 0, over: false };
    let [raf, seen, first, tx, ty, lx, ly] = [0, false, true, -0.3, 0, -0.4, 0.5];

    const frame = (now: number) => {
      raf = seen && !still ? requestAnimationFrame(frame) : 0;
      // with motion off, every scene is shown as it ends
      const t = now / 1000 + (still ? 1e4 : 0);
      const width = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2));
      if (!width) return;
      if (cv.width !== width) {
        cv.width = width;
        cv.height = Math.round((width * rows) / cols);
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform1f(u.px, width / nx);
      }
      sc.clearRect(0, 0, nx, ny);
      sc.save();
      sc.scale(FINE, FINE);
      scene.current(sc, cols, rows, t, still);
      sc.restore();
      const px = sc.getImageData(0, 0, nx, ny).data;
      const ease = first || still ? 1 : 0.14;
      first = false;
      for (let i = 0; i < height.length; i++) {
        const [r, g, b] = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
        let target = (Math.max(r, g, b) / 255) * (px[i * 4 + 3] / 255);
        if (!still) {
          const x = (i % nx) / FINE;
          const y = ((i / nx) | 0) / FINE;
          target += 0.025 * Math.sin(x * 0.35 + y * 0.22 + t * 1.6);
          const d2 = (x - ptr.x) ** 2 + (y - ptr.y) ** 2;
          if (d2 < 500) {
            const d = Math.sqrt(d2);
            const age = t - ptr.down;
            target += 0.3 * Math.exp(-d2 / 14);
            if (age < 2) target += 0.3 * Math.sin(d * 0.9 - age * 12) * Math.exp(-age * 2.2 - d * 0.1);
          }
        }
        height[i] += (target - height[i]) * ease;
        bytes[i * 4] = Math.max(0, Math.min(255, height[i] * 212));
        bytes[i * 4 + 1] = r > b + 70 ? (g > r * 0.55 ? 2 : 1) : 0;
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      // lean back more the lower the slab sits on the screen; follow the pointer
      const box = cv.getBoundingClientRect();
      const pass = Math.max(-0.6, Math.min(0.6, (box.top + box.height / 2) / innerHeight - 0.5));
      const goalX = still ? -0.2 : -0.3 - pass * 0.45 + (ptr.over ? ptr.v * 0.25 : 0);
      const goalY = still ? 0 : ptr.over ? ptr.u * 0.3 : Math.sin(t * 0.4) * 0.1;
      const k = still ? 1 : 0.08;
      tx += (goalX - tx) * k;
      ty += (goalY - ty) * k;
      lx += ((ptr.over ? ptr.u * 1.4 : Math.sin(t * 0.5) * 0.6) - lx) * k;
      ly += ((ptr.over ? -ptr.v * 1.4 : 0.5) - ly) * k;
      const len = Math.hypot(lx, ly, 0.8);
      gl.uniform2f(u.tilt, tx, ty);
      gl.uniform3f(u.L, lx / len, ly / len, 0.8 / len);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, nx * ny);
      cv.dataset.ready = "";
    };

    kick.current = () => {
      raf ||= requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick.current();
    });
    io.observe(cv);
    const ro = new ResizeObserver(() => kick.current());
    ro.observe(cv);
    const onScroll = () => {
      if (still && seen) kick.current();
    };
    const move = (e: PointerEvent) => {
      ptr.over = true;
      ptr.u = (e.offsetX / cv.clientWidth) * 2 - 1;
      ptr.v = (e.offsetY / cv.clientHeight) * 2 - 1;
      ptr.x = (e.offsetX / cv.clientWidth) * cols;
      ptr.y = (e.offsetY / cv.clientHeight) * rows;
    };
    const leave = () => {
      ptr.over = false;
      ptr.x = ptr.y = -99;
    };
    const down = (e: PointerEvent) => {
      move(e);
      ptr.down = performance.now() / 1000;
    };
    addEventListener("scroll", onScroll, { passive: true });
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("pointerdown", down);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("pointerdown", down);
    };
  }, [cols, rows]);

  return <canvas ref={ref} role="img" aria-label={label} className="block w-full" style={{ aspectRatio: `${cols} / ${rows}` }} />;
}
