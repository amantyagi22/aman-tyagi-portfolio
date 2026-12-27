"use client";

import { useEffect, useRef } from "react";

/* Take-off. When the page leaves the ground, a red cape climbs past the
   camera: a real sheet of cloth (points joined by threads that keep their
   length), pinned along the shoulders and thrown about by the wind. */

const NX = 34; // points across
const NY = 46; // points down
const LEN = 1.9;
const SECONDS = 1.9;

const VERT = `
attribute vec3 p, n; attribute vec2 uv; uniform float asp; varying vec3 vN; varying vec2 vUV;
void main(){vN=n;vUV=uv;gl_Position=vec4(p.x/asp,p.y,-p.z*.2,1.-p.z*.3);}`;
const FRAG = `
precision highp float; varying vec3 vN; varying vec2 vUV;
void main(){
  vec3 n=normalize(vN); if(n.z<0.) n=-n;
  vec3 L=normalize(vec3(.5,.6,.65));
  float d=max(dot(n,L),0.), spec=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),16.);
  vec3 c=mix(vec3(.34,.02,.04),vec3(.95,.13,.14),d)*(.72+.28*n.z);
  c+=vec3(1.,.6,.5)*spec*.4;
  c*=1.+sin(vUV.x*700.)*sin(vUV.y*900.)*.05;     // the weave
  c*=.55+.45*smoothstep(0.,.05,min(vUV.x,1.-vUV.x)); // a darker hem
  gl_FragColor=vec4(c,1.);
}`;

function run(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl", { antialias: true });
  if (!gl || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const prog = gl.createProgram()!;
  const sources = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const;
  for (const [type, text] of sources) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  ["p", "n", "uv"].forEach((name, i) => gl.bindAttribLocation(prog, i, name));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);

  const count = NX * NY;
  const pos = new Float32Array(count * 3);
  const prev = new Float32Array(count * 3);
  const mesh = new Float32Array(count * 6); // position and normal for each point
  const uv = new Float32Array(count * 2);
  const tris: number[] = [];
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const a = j * NX + i;
      uv.set([i / (NX - 1), j / (NY - 1)], a * 2);
      if (i < NX - 1 && j < NY - 1) tris.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const uAsp = gl.getUniformLocation(prog, "asp");

  let [raf, start, asp, k] = [0, 0, 1, 1];
  // narrow at the shoulders, wide at the hem
  const width = (v: number) => (1 + 1.3 * v ** 0.8) * k;
  const down = () => (LEN * k) / (NY - 1);

  const pin = (ax: number, ay: number) => {
    for (let i = 0; i < NX; i++) {
      const u = i / (NX - 1) - 0.5;
      const wrap = 1 - 4 * u * u; // it curves round the shoulders
      pos.set([ax + u * width(0), ay - 0.08 * k * wrap, 0.18 * k * wrap], i * 3);
    }
  };
  // pull two points back to the length of the thread between them
  const link = (a: number, b: number, rest: number, fixed: boolean) => {
    const [ao, bo] = [a * 3, b * 3];
    const [dx, dy, dz] = [pos[bo] - pos[ao], pos[bo + 1] - pos[ao + 1], pos[bo + 2] - pos[ao + 2]];
    const f = (1 - rest / (Math.hypot(dx, dy, dz) || 1e-6)) * (fixed ? 1 : 0.5);
    if (!fixed) {
      pos[ao] += dx * f;
      pos[ao + 1] += dy * f;
      pos[ao + 2] += dz * f;
    }
    pos[bo] -= dx * f;
    pos[bo + 1] -= dy * f;
    pos[bo + 2] -= dz * f;
  };

  const step = (t: number, ax: number, ay: number) => {
    const dt2 = (1 / 120) ** 2;
    for (let j = 1; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const o = (j * NX + i) * 3;
        const [u, v] = [i / (NX - 1), j / (NY - 1)];
        const gust = v * k * (16 * Math.sin(u * 7 + v * 5 - t * 11) + 9 * Math.sin(v * 9 - t * 17 + u * 3));
        const acc = [4 * v * k * Math.sin(v * 4 - t * 6), -15 * k, gust];
        for (let c = 0; c < 3; c++) {
          const here = pos[o + c];
          pos[o + c] += (here - prev[o + c]) * 0.985 + acc[c] * dt2;
          prev[o + c] = here;
        }
      }
    pin(ax, ay);
    for (let pass = 0; pass < 4; pass++)
      for (let j = 0; j < NY; j++) {
        const across = width(j / (NY - 1)) / (NX - 1);
        const diagonal = Math.hypot(across, down());
        for (let i = 0; i < NX; i++) {
          const a = j * NX + i;
          if (j && i < NX - 1) link(a, a + 1, across, false);
          if (j < NY - 1) {
            link(a, a + NX, down(), !j);
            if (i < NX - 1) link(a, a + NX + 1, diagonal, !j);
            if (i) link(a, a + NX - 1, diagonal, !j);
          }
        }
      }
  };

  const frame = (now: number) => {
    const p = (now - start) / 1000 / SECONDS;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (p > 1.25) return void (raf = 0);
    raf = requestAnimationFrame(frame);
    const [ax, ay] = [asp * (-0.2 + 0.35 * p), -1.2 + (2.7 + LEN * k) * p ** 1.4];
    step(now / 1000, ax, ay);
    step(now / 1000 + 1 / 120, ax, ay);
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const a = j * NX + i;
        const [l, r] = [(a - (i ? 1 : 0)) * 3, (a + (i < NX - 1 ? 1 : 0)) * 3];
        const [up, dn] = [(a - (j ? NX : 0)) * 3, (a + (j < NY - 1 ? NX : 0)) * 3];
        const [x1, y1, z1] = [pos[r] - pos[l], pos[r + 1] - pos[l + 1], pos[r + 2] - pos[l + 2]];
        const [x2, y2, z2] = [pos[up] - pos[dn], pos[up + 1] - pos[dn + 1], pos[up + 2] - pos[dn + 2]];
        mesh.set([pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2], y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2], a * 6);
      }
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0);
  };

  const fly = () => {
    if (raf) return;
    const dpr = Math.min(devicePixelRatio, 1.5);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    asp = cv.width / cv.height;
    k = Math.max(1, asp * 0.7);
    gl.uniform1f(uAsp, asp);
    // it starts hanging straight, just under the screen
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const v = j / (NY - 1);
        pos.set([-0.2 * asp + (i / (NX - 1) - 0.5) * width(v), -1.2 - v * LEN * k, 0], (j * NX + i) * 3);
      }
    prev.set(pos);
    start = performance.now();
    raf = requestAnimationFrame(frame);
  };
  addEventListener("takeoff", fly);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("takeoff", fly);
  };
}

export function Cape() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => run(ref.current!), []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 size-full" />;
}
