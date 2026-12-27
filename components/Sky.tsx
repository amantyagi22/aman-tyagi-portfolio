"use client";

import { useEffect, useRef } from "react";

/* The sky behind the page. Scrolling is climbing: a field at dawn, up through
   cloud, into thin dark air, and out to where the sun comes up over the planet.
   One fragment shader, graded like film. */

const FRAG = `
precision highp float;
uniform vec2 res; uniform float t, alt, vel, boom;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
// a sun: warm bloom, hot core, and the long blue streak of an anamorphic lens
vec3 flare(vec2 q,float k){float d=length(q);return k*(vec3(1.,.86,.66)*(.022/(d+.028))+vec3(1.,.95,.9)*(.0016/(d*d+.0012))+vec3(.62,.78,1.)*(.0035/(abs(q.y)+.0035))*exp(-abs(q.x)*2.2));}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y;
  p+=(vec2(n(vec2(t*6.,1.)),n(vec2(4.,t*6.)))-.5)*.014*vel;   // a hand-held camera
  float a=alt, up=p.y+.5;
  float k1=smoothstep(0.,.3,a), k2=smoothstep(.5,.86,a);
  vec3 lo=mix(mix(vec3(.90,.66,.46),vec3(.60,.69,.78),k1),vec3(.05,.10,.22),k2);
  vec3 hi=mix(mix(vec3(.20,.30,.42),vec3(.15,.27,.44),k1),vec3(.003,.005,.012),k2);
  vec3 c=mix(lo,hi,smoothstep(-.05,1.05,up));
  vec2 g=floor(gl_FragCoord.xy/2.); float s=h(g);
  c+=step(.9982,s)*smoothstep(.62,.9,a)*(.55+.45*sin(t*1.7+s*90.));
  // the field, and the first sun
  float hy=mix(-.16,-1.5,smoothstep(0.,.2,a)), i1=1.-smoothstep(.04,.2,a);
  if(p.y<hy){
    float d=hy-p.y, z=1./(d+.03);
    float w=n(vec2(p.x*z*26.+sin(t*.6+z)*.6,z*5.)), rows=n(vec2(p.x*z*3.,z*.9+t*.05));
    vec3 f=mix(vec3(.10,.08,.05),vec3(.62,.46,.22),w*.7+rows*.3)*(.5+.7*exp(-abs(p.x-.38)*2.2));
    c=mix(f,lo*.9,exp(-d*9.));
  }
  c+=flare(p-vec2(.38,hy+.035),i1);
  // cloud, in three depths; the near ones pass faster
  float cd=smoothstep(.1,.3,a)*(1.-smoothstep(.56,.74,a));
  if(cd>.001){
    for(int i=0;i<3;i++){
      float fi=float(i), sc=1.4+fi*1.5, th=mix(.9,.36,cd);
      float cl=fbm(vec2(p.x*sc+fi*7.3,p.y*sc+a*(5.+fi*9.)+t*.02));
      c=mix(c,mix(vec3(.42,.48,.56),vec3(.96,.95,.93),smoothstep(th,th+.4,cl)),smoothstep(th,th+.22,cl)*(.55+.15*fi));
    }
    c=mix(c,vec3(.80,.84,.88),cd*cd*.3);
  }
  // the planet, its thin blue line, and the second sun
  vec2 C=vec2(0.,-2.92+.44*smoothstep(.8,1.,a)); float R=2.3, d=length(p-C)-R, e=smoothstep(.78,.9,a);
  if(d<0.){
    float lit=exp(d*7.);
    c=mix(c,vec3(.012,.03,.07)+vec3(.10,.24,.5)*lit+vec3(.5,.55,.6)*lit*smoothstep(.5,.75,fbm((p-C)*9.+vec2(t*.01,0.))),e);
  }
  c+=(vec3(.3,.58,1.)*exp(-abs(d)*38.)*.9+vec3(.2,.4,.9)*exp(-max(d,0.)*9.)*.28*step(0.,d))*e;
  c+=flare(p-vec2(-.16,C.y+sqrt(R*R-.0256)+.004),smoothstep(.9,1.,a)*1.3);
  // speed, and the ring left behind on take-off
  c+=pow(n(vec2(p.x*110.,p.y*1.2+t*28.)),9.)*vel*.5;
  float br=length(p-vec2(0.,-.08))-boom*1.5;
  c+=vec3(.9,.95,1.)*exp(-br*br*260.)*exp(-boom*2.2)*.55;
  // the grade: less colour, darker corners, grain
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.82);
  c=pow(max(c,0.),vec3(1.06))*(1.-.42*dot(p,p));
  c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.05;
  gl_FragColor=vec4(c,1.);
}`;

const ORBIT = 408000; // metres, where the climb ends

function run(cv: HTMLCanvasElement, hud: HTMLElement) {
  const gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return () => {};
  const prog = gl.createProgram()!;
  const sources = [
    [gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const;
  for (const [type, src] of sources) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["res", "t", "alt", "vel", "boom"].map((n) => [n, gl.getUniformLocation(prog, n)]));

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let [climb, vel, raf, last, boomAt] = [-1, 0, 0, scrollY, -1e9];
  const resize = () => {
    // the sky is soft, so one canvas pixel per CSS pixel is enough
    cv.width = innerWidth;
    cv.height = cv.clientHeight;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u.res, cv.width, cv.height);
  };
  const draw = (now: number) => {
    raf = still ? 0 : requestAnimationFrame(draw);
    const max = document.documentElement.scrollHeight - innerHeight;
    const goal = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    climb = climb < 0 || still ? goal : climb + (goal - climb) * 0.1;
    vel += (Math.min(1, Math.abs(scrollY - last) / 70) - vel) * 0.15;
    const line = innerHeight * 0.3;
    if (!still && last < line && scrollY >= line) {
      boomAt = now;
      dispatchEvent(new Event("takeoff")); // the cape listens for this
    }
    last = scrollY;
    gl.uniform1f(u.t, still ? 0 : (now / 1000) % 3600);
    gl.uniform1f(u.alt, climb);
    gl.uniform1f(u.vel, still ? 0 : vel);
    gl.uniform1f(u.boom, (now - boomAt) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.dataset.ready = "";
    hud.textContent = `${Math.round(ORBIT * climb ** 3).toLocaleString("en-US")} m`;
  };
  const kick = () => {
    if (still) draw(performance.now());
  };
  const onResize = () => {
    resize();
    kick();
  };
  resize();
  raf = requestAnimationFrame(draw);
  addEventListener("resize", onResize);
  addEventListener("scroll", kick, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", kick);
  };
}

export function Sky() {
  const cv = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLSpanElement>(null);
  useEffect(() => run(cv.current!, hud.current!), []);
  return (
    <div aria-hidden="true">
      <canvas ref={cv} className="sky" />
      <p className="eyebrow fixed bottom-5 left-5 z-10 hidden min-[1120px]:block">
        Altitude
        <span ref={hud} className="mt-1 block font-display text-base tracking-[0.08em] text-frost tabular-nums">0 m</span>
      </p>
    </div>
  );
}
