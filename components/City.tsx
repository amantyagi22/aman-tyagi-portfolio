"use client";

import { useEffect, useRef } from "react";

/* The city under the page, seen from above. Scrolling is falling: the camera
   starts over the roofs and ends at street level. Towers are instanced boxes,
   inked and halftoned in the fragment shader. */

const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec4 box; in vec2 hs;
uniform vec3 cam; uniform vec2 tilt; uniform float asp, roll;
out vec3 w; out vec3 nn; out vec2 q; flat out float seed; flat out float top; out float dep;
void main(){
  w=vec3(box.x+p.x*box.z,p.y*hs.x,box.y+p.z*box.w); nn=n; seed=hs.y; top=hs.x;
  q=vec2(abs(n.x)>.5?p.z*box.w:p.x*box.z, abs(n.x)>.5?box.w:box.z);
  vec2 d=w.xz-cam.xz; float c=cos(roll),s=sin(roll); d=mat2(c,-s,s,c)*d;
  float z=cam.y-w.y; d+=tilt*z; dep=z;
  gl_Position=vec4(d.x*1.15/max(asp,.75),-d.y*1.15*(asp<.75?asp/.75:1.),z*1.004-.8,z);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 w; in vec3 nn; in vec2 q; flat in float seed; flat in float top; in float dep;
uniform float t, dpr; out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dots(float v,float s){vec2 g=mat2(.8,-.6,.6,.8)*gl_FragCoord.xy/(s*dpr);g=fract(g)-.5;return smoothstep(.06,-.06,length(g)-v*.62);}
const vec3 INK=vec3(.035,.03,.10), NAVY=vec3(.09,.10,.33), BLUE=vec3(.13,.24,.72), PINK=vec3(.86,.10,.44), RED=vec3(.89,.12,.17), YEL=vec3(1.,.80,.16), CYAN=vec3(.36,.83,.98);
void main(){
  vec3 c; float glow=exp(-max(w.y,0.)*.060);
  if(nn.y>.5&&w.y<.1){
    // the street: tarmac, lanes, and headlights going both ways
    c=INK*1.6; vec2 a=abs(fract(w.xz/20.+.5)-.5)*20.;
    bool ns=a.x<4.2, ew=a.y<4.2;
    if(!ns&&!ew) c=NAVY*.9;
    float along=ns?w.z:w.x, across=ns?w.x:w.z, off=ns?a.x:a.y;
    if((ns||ew)&&!(ns&&ew)){
      if(off<.12&&fract(along*.35)<.55) c=YEL;
      float lane=floor(across/20.+.5), sd=sign(fract(across/20.+.5)-.5);
      float x=along+sd*t*(5.+3.*h1(vec2(lane,sd)));
      float id=floor(x/7.); vec2 k=vec2(fract(x/7.)*7.-3.5,off-2.1);
      if(h1(vec2(id,lane+sd*9.))>.42){
        float car=max(abs(k.x)-1.3,abs(k.y)-.72);
        if(car<0.) c=h1(vec2(id,lane))>.5?YEL:(h1(vec2(id,lane+2.))>.5?RED:vec3(.95));
        if(car<0.&&abs(k.x+.1)<.5&&abs(k.y)<.5) c=INK;
        float beam=k.x*-sd-1.3; if(beam>0.&&beam<2.6&&abs(k.y)<.35+beam*.28) c=mix(c,YEL,.55*(1.-beam/2.6));
      }
    } else if(ns&&ew){ if((abs(a.x-3.6)<.35&&fract(w.z*.9)<.5)||(abs(a.y-3.6)<.35&&fract(w.x*.9)<.5)) c=vec3(.8); }
    c+=PINK*.10;
  } else if(nn.y>.5){
    // a roof: rim, a hut, a helipad now and then
    vec2 e=abs(fract(w.xz/20.)-.5)*20.; c=mix(NAVY*.75,BLUE*.55,h1(vec2(seed,3.)));
    float rim=q.y*.5-abs(q.x); if(rim<.34) c=mix(CYAN,PINK,step(.5,fract(seed*7.)))*.9;
    vec2 m=fract(w.xz/20.)*20.-10.; 
    if(fract(seed*13.)>.72){float r=length(m);if(abs(r-2.6)<.16)c=YEL;if(abs(abs(m.x)-.9)<.18&&abs(m.y)<1.4||abs(m.y)<.18&&abs(m.x)<.9)c=YEL;}
    else {vec2 b=abs(m-vec2(1.4,-1.2)*sign(seed-.5));if(max(b.x-1.5,b.y-1.1)<0.)c=INK*2.4;if(abs(max(b.x-1.5,b.y-1.1))<.1)c=BLUE;}
    c=mix(c,INK,dots(.42*smoothstep(60.,-10.,top),6.));
  } else {
    // a wall: one flat colour per side, windows, dots thickening upwards
    vec3 base=nn.x>.5?BLUE*.80:nn.x<-.5?vec3(.33,.10,.46):nn.z>.5?NAVY*1.15:vec3(.52,.09,.38);
    c=base; c=mix(c,PINK,glow*.42);
    float sh=smoothstep(0.,1.,w.y/max(top,1.)); c=mix(c,INK,dots(sh*.85,6.));
    vec2 g=vec2((q.x+q.y*.5)/1.35,w.y/1.9); vec2 i=floor(g), f=fract(g);
    float nx=floor(q.y/1.35);
    if(i.x<nx&&f.x>.20&&f.x<.80&&f.y>.24&&f.y<.80&&w.y<top-1.2){
      float r=h1(i+seed*91.+nn.xz*7.); float on=step(.60,r);
      if(r>.985) on=step(0.,sin(t*2.+r*900.));
      vec3 lit=r>.93?PINK*1.15:r>.80?CYAN:YEL; c=on>.5?lit:INK*1.5;
      if(on>.5&&f.y<.34) c*=.72;
    }
    float ed=min(q.y*.5-abs(q.x),top-w.y); if(ed<.13) c=INK;
    if(ed>=.13&&ed<.24) c=mix(c,vec3(1.),.35);
  }
  c=mix(c,INK,smoothstep(70.,175.,dep)*.35);
  o=vec4(c,1.);
}`;

/* one cube, only the faces that can be seen from above */
function cube() {
  const v: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[]) =>
    [a, b, c, a, c, d].forEach((p) => v.push(...p, ...n));
  const [l, r] = [-0.5, 0.5];
  quad([l, 1, l], [r, 1, l], [r, 1, r], [l, 1, r], [0, 1, 0]);
  quad([r, 0, l], [r, 1, l], [r, 1, r], [r, 0, r], [1, 0, 0]);
  quad([l, 0, l], [l, 1, l], [l, 1, r], [l, 0, r], [-1, 0, 0]);
  quad([l, 0, r], [r, 0, r], [r, 1, r], [l, 1, r], [0, 0, 1]);
  quad([l, 0, l], [r, 0, l], [r, 1, l], [l, 1, l], [0, 0, -1]);
  return new Float32Array(v);
}

/* x, z, width, depth, height, seed. The first box is the ground. */
function towers() {
  const out = [0, 0, 900, 900, 0.001, 0.5];
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = -9; i < 9; i++)
    for (let j = -9; j < 9; j++) {
      const near = Math.hypot(i + 0.5, j + 0.5) < 2;
      const h = (near ? 52 : 16) + rnd() * (near ? 36 : 62);
      out.push(i * 20 + 10, j * 20 + 10, 9.6 + rnd() * 1.6, 9.6 + rnd() * 1.6, h, rnd());
    }
  return new Float32Array(out);
}

function run(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return () => {};
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);
  const attr = (name: string, size: number, stride: number, off: number, div: number) => {
    const a = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, size, gl.FLOAT, false, stride * 4, off * 4);
    gl.vertexAttribDivisor(a, div);
  };
  const mesh = cube();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  attr("p", 3, 6, 0, 0);
  attr("n", 3, 6, 3, 0);
  const boxes = towers();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, boxes, gl.STATIC_DRAW);
  attr("box", 4, 6, 0, 1);
  attr("hs", 2, 6, 4, 1);
  gl.enable(gl.DEPTH_TEST);
  const u = Object.fromEntries(
    ["cam", "tilt", "asp", "roll", "t", "dpr"].map((n) => [n, gl.getUniformLocation(prog, n)]),
  );

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: 0, y: 0 };
  let [mx, my, fall, raf, last] = [0, 0, -1, 0, 0];
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    cv.width = innerWidth * dpr;
    cv.height = cv.clientHeight * dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.asp, cv.width / cv.height);
  };
  const draw = (now: number) => {
    raf = still ? 0 : requestAnimationFrame(draw);
    if (!still && now - last < 15) return;
    last = now;
    const max = document.documentElement.scrollHeight - innerHeight;
    const goal = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    fall = fall < 0 || still ? goal : fall + (goal - fall) * 0.12;
    mx += (mouse.x - mx) * 0.05;
    my += (mouse.y - my) * 0.05;
    const t = still ? 0 : now / 1000;
    gl.uniform3f(u.cam, Math.sin(t * 0.21) * 0.8, 128 - 112 * Math.pow(fall, 0.8), Math.cos(t * 0.17) * 0.8);
    gl.uniform2f(u.tilt, -mx * 0.1, -my * 0.1 - 0.04);
    gl.uniform1f(u.roll, 0.32 - fall * 0.5 + Math.sin(t * 0.13) * 0.02);
    gl.uniform1f(u.t, t);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 6, boxes.length / 6);
    cv.dataset.ready = "";
  };
  const kick = () => {
    if (still) draw(performance.now());
  };
  const move = (e: PointerEvent) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  };
  const onResize = () => {
    resize();
    kick();
  };
  resize();
  raf = requestAnimationFrame(draw);
  addEventListener("resize", onResize);
  addEventListener("scroll", kick, { passive: true });
  if (!still) addEventListener("pointermove", move, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", kick);
    removeEventListener("pointermove", move);
  };
}

export function City() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => run(ref.current!), []);
  return <canvas ref={ref} aria-hidden="true" className="city" />;
}
