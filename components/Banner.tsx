"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

/* The picture at the top: a meadow of poppies under a summer sky, painted by
   one fragment shader, so the clouds drift and the flowers move in the wind.
   In the dark theme the same field is seen at night. */

const FRAG = `
precision highp float;
uniform vec2 res; uniform float t, dark;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/res; vec2 p=vec2((uv.x-.5)*res.x/res.y,uv.y);
  float hz=.42, sy=clamp((p.y-hz)/(1.-hz),0.,1.);
  vec3 c=mix(vec3(.78,.90,.98),vec3(.10,.37,.83),pow(sy,.7));
  c+=vec3(1.,.92,.75)*.16*exp(-length(p-vec2(-.9,1.05))*1.6);          // the sun, just out of frame
  // heaped clouds: one noise bends another, and the side facing the sun is lit
  vec2 q=vec2(p.x*.95+t*.012,(p.y-hz)*2.3/(sy*.9+.35));
  vec2 qq=q+vec2(fbm(q*1.3+vec2(0.,t*.004))*.55,0.)+3.;
  float den=fbm(qq), sun=fbm(qq+vec2(-.07,.17));
  vec3 cc=mix(vec3(.58,.68,.83),vec3(1.,.99,.96),clamp(.55+(den-sun)*5.+(den-.45)*1.6,0.,1.));
  c=mix(c,cc,smoothstep(.45,.58,den)*smoothstep(0.,.05,p.y-hz));
  c+=vec3(1.,.95,.85)*dark*step(.9975,fract(sin(dot(floor(gl_FragCoord.xy/1.5),vec2(12.9898,78.233)))*43758.5453))*step(hz+.05,p.y)*4.;
  // far hills and one tree
  if(p.y<hz+.03*n(vec2(p.x*3.+4.,0.))+.010*n(vec2(p.x*15.,2.))) c=mix(vec3(.38,.58,.50),vec3(.30,.52,.36),n(p*vec2(9.,40.)));
  vec2 tp=p-vec2(-.22,hz+.012);
  float tree=min(min(length(tp-vec2(0.,.056))-.048,length(tp-vec2(-.04,.036))-.034),length(tp-vec2(.04,.034))-.036)+(n(p*70.)-.5)*.016;
  if(abs(tp.x)<.005&&tp.y<.02&&tp.y>-.02) c=vec3(.22,.15,.09);
  if(tree<0.) c=mix(vec3(.08,.26,.10),vec3(.36,.60,.18),smoothstep(-.03,.07,tp.y-tp.x*.5)+(n(p*120.)-.5)*.5);
  if(p.y<hz){
    // the ground in log depth, so everything on it keeps its shape as it recedes
    float gy=hz-p.y, z=1./(gy+.03); vec2 g=vec2(p.x*z,log(z));
    float wind=sin(t*.9+g.x*.5+g.y*3.);
    vec3 f=mix(vec3(.12,.36,.07),vec3(.52,.76,.20),fbm(vec2(g.x*5.+wind*.08,g.y*11.))*.8+n(vec2(g.x*38.+wind*.4,g.y*60.))*.30);
    f*=.84+.30*fbm(vec2(g.x*.5-t*.05,g.y*1.2));                        // cloud shadows crossing the field
    // poppies at three depths: a far carpet, a middle crowd, a few close enough to count
    for(int k=0;k<3;k++){
      float s=k==0?9.:k==1?4.2:1.9, gate=k==0?.30:k==1?.50:.58;
      vec2 gc=vec2(g.x*s,g.y*s*1.6)+float(k)*5.3, id=floor(gc); float r=h(id+float(k)*31.);
      if(r>gate){
        vec2 o=fract(gc)-.5-vec2(h(id+3.)-.5,h(id+7.)-.5)*.45-vec2(sin(t*1.5+r*40.)*.045,0.);
        if(k==2&&abs(o.x)<.022&&o.y<0.) f=vec3(.10,.30,.07);              // a stem
        float rad=(.21+.13*h(id+11.))*(1.+.10*sin(atan(o.y,o.x)*4.+r*20.)), dd=length(o*vec2(1.,1.25));
        vec3 red=mix(vec3(.66,.03,.03),vec3(1.,.27,.10),smoothstep(-.3,.3,o.y-o.x*.5)+(r-.75));
        if(k>0&&dd<rad*.24) red=vec3(.09,.03,.05);
        f=mix(f,red,smoothstep(rad,rad*.80,dd));
      }
    }
    c=mix(f,vec3(.56,.74,.50),exp(-gy*11.)*.85);                        // haze at the horizon
  }
  c=mix(c*vec3(1.03,1.01,.97),c*vec3(.13,.20,.40)+vec3(.0,.01,.03),dark*.94);
  gl_FragColor=vec4(c,1.);
}`;

function paint(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  const sources = [
    [gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const;
  for (const [type, text] of sources) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["res", "t", "dark"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  let dark = -1;
  return (seconds: number) => {
    const dpr = Math.min(devicePixelRatio, 2);
    const [w, h] = [Math.round(cv.clientWidth * dpr), Math.round(cv.clientHeight * dpr)];
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
    }
    const goal = document.documentElement.dataset.theme === "dark" ? 1 : 0;
    dark = dark < 0 ? goal : dark + (goal - dark) * 0.06;
    gl.uniform2f(u.res, w, h);
    gl.uniform1f(u.t, seconds);
    gl.uniform1f(u.dark, dark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.dataset.ready = "";
    return Math.abs(goal - dark) > 0.002; // still fading between day and night
  };
}

export function Banner() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const cv = ref.current!;
    const draw = paint(cv);
    if (!draw) return;
    const still = paused || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let [raf, seen, clock, last] = [0, true, Number(cv.dataset.clock ?? 20), performance.now()];
    const frame = (now: number) => {
      if (!still) clock += (now - last) / 1000;
      last = now;
      cv.dataset.clock = String(clock);
      const fading = draw(clock);
      raf = seen && (!still || fading) ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      last = performance.now();
      raf ||= requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick();
    });
    io.observe(cv);
    const ro = new ResizeObserver(kick);
    ro.observe(cv);
    const theme = new MutationObserver(kick);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
    };
  }, [paused]);

  return (
    <div className="banner relative -mx-2 h-[42vw] max-h-[340px] min-h-[190px]">
      <canvas ref={ref} role="img" aria-label="A meadow of red poppies under a blue sky with drifting clouds" className="size-full" />
      <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} className="glass absolute top-[26%] right-[7%] flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-white motion-reduce:hidden">
        <Icon name={paused ? "play" : "pause"} className="size-3" />
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
