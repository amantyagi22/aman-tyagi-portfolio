"use client";

import { useEffect, useRef } from "react";
import { peek } from "@/lib/system";

/* A lighthouse on a headland, painted by one fragment shader. It is the site's
   status light: day in the light theme, night in the dark one, and a storm
   rolls in when a visitor takes the system down. The still images underneath
   are frames of the same shader, for first paint and for no WebGL. */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `
precision highp float;
uniform vec2 res; uniform float t, night, storm, dusk;
// smoothstep is undefined when its edges are reversed, and they often are here
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}

const float H=.40;

vec3 sky(vec2 u,float asp,vec2 sun){
  float y=clamp((u.y-H)/(1.-H),0.,1.);
  vec3 day=mix(vec3(.98,.86,.72),vec3(.55,.76,.90),ss(0.,.38,y));
  day=mix(day,vec3(.20,.47,.75),ss(.25,1.,y));
  vec3 ds=mix(vec3(1.,.62,.36),vec3(.86,.44,.46),ss(0.,.35,y));
  ds=mix(ds,vec3(.24,.24,.45),ss(.2,1.,y));
  vec3 nt=mix(vec3(.13,.20,.36),vec3(.025,.04,.11),ss(0.,.9,y));
  vec3 c=mix(mix(day,ds,dusk),nt,night);
  float d=distance(u,sun);
  c+=(1.-night)*(1.-storm)*(vec3(1.,.75,.45)*.42*exp(-d*3.2)+vec3(1.,.9,.7)*ss(.05,.038,d));
  c+=night*(1.-storm)*(vec3(.8,.88,1.)*ss(.036,.030,d)+vec3(.35,.45,.7)*.30*exp(-d*5.));
  return mix(c,mix(vec3(.38,.42,.47),vec3(.13,.16,.21),y)*mix(1.,.34,night),storm*.93);
}

void main(){
  vec2 u=gl_FragCoord.xy/res.y; float asp=res.x/res.y, px=1.4/res.y;
  float wind=1.+storm*5.;
  vec2 sun=vec2(asp*.36,mix(H+.13,.80,night));
  vec3 c=sky(u,asp,sun);

  // stars, then clouds in rough perspective
  if(u.y>H){
    vec2 g=floor(u*70.),f=fract(u*70.)-.5; float r=hash(g);
    float s=ss(.16,.0,length(f-(vec2(hash(g+3.),hash(g+7.))-.5)*.6))*step(.93,r);
    c+=night*(1.-storm)*s*(.45+.55*sin(t*1.6+r*90.))*ss(H,.65,u.y);
    float e=1./(u.y-H+.30);
    vec2 q=vec2((u.x-asp*.5)*e*.62,e*1.9)+vec2(t*.010*wind,0.);
    float n=fbm(q*1.25+fbm(q*2.)*.45), lit=fbm((q+vec2(.10,-.16))*1.25+fbm(q*2.)*.45);
    float dens=ss(mix(.50,.26,storm),mix(.80,.62,storm),n);
    float sh=clamp(.62+(n-lit)*2.6,0.,1.);
    vec3 cl=mix(mix(vec3(.62,.66,.76),vec3(1.,.97,.92),sh),mix(vec3(.42,.28,.42),vec3(1.,.68,.50),sh),dusk);
    cl=mix(cl,mix(vec3(.06,.08,.16),vec3(.17,.22,.36),sh),night);
    cl=mix(cl,mix(vec3(.10,.12,.15),vec3(.40,.43,.48),sh)*mix(1.,.45,night),storm);
    c=mix(c,cl,dens*ss(H,H+.10,u.y)*mix(.92,.75,night));
  }

  // the sea
  if(u.y<H){
    float d=H-u.y, z=1./(d+.035);
    vec2 w=vec2((u.x-asp*.5)*z*1.7,z*2.6);
    float a=noise(w+vec2(t*.25*wind,t*.5)),b=noise(w*2.3-vec2(t*.4,t*.35*wind));
    float wave=a*.6+b*.4;
    vec3 deep=mix(mix(vec3(.05,.27,.38),vec3(.17,.17,.32),dusk),vec3(.015,.045,.10),night);
    vec3 far=sky(vec2(u.x,H+d*.7+.02),asp,vec2(-9.))*.82;
    c=mix(far,deep,ss(0.,.42,d)*.85+.10);
    c=mix(c,vec3(.12,.17,.20)*mix(1.,.4,night),storm*.75);
    c+=(wave-.5)*mix(.13,.26,storm)*mix(1.,.45,night)*ss(0.,.06,d);
    float path=exp(-pow((u.x-sun.x)/(.035+d*.55),2.));
    float gl=ss(.60,.80,wave)*path*(1.-storm);
    c+=gl*mix(vec3(1.,.80,.52),vec3(.55,.65,.85),night)*mix(.95,.55,night);
    c=mix(c,vec3(.86,.90,.92)*mix(1.,.4,night),storm*ss(.70,.86,wave)*.55);
  }

  // one small boat, home by the time the storm comes
  vec2 bo=vec2(mod(asp*.56+t*.004,asp*1.2)-.05,H-.022+sin(t*.9)*.002);
  vec2 q=u-bo; float side=step(0.,q.x)*2.-1.;
  float sail=max(abs(q.x)-max(0.,.052-q.y)*.34*(side>0.?1.:.62),max(-q.y+.008,q.y-.052));
  float hull=max(abs(q.y-.001)-.0045,abs(q.x)-.024-q.y*.8);
  float in1=1.-ss(.35,.7,storm);
  c=mix(c,mix(mix(vec3(.99,.97,.93),vec3(.95,.66,.5),dusk),vec3(.20,.26,.38),night),ss(px,0.,sail)*in1);
  c=mix(c,vec3(.24,.14,.12)*mix(1.,.35,night),ss(px,0.,hull)*in1);

  // the headland
  float k=ss(asp*.60,asp*.86,u.x);
  float bump=fbm(vec2(u.x*9.,3.))*.045;
  float top=H-.07+k*.20+bump*k, bot=H-.05-k*.13-fbm(vec2(u.x*14.,8.))*.05;
  float land=ss(px,0.,u.y-top)*ss(-px,px,u.y-bot)*step(asp*.60,u.x);
  float into=top-u.y, tex=fbm(vec2(u.x*34.,u.y*16.)), tuft=fbm(u*vec2(60.,24.));
  vec3 grass=mix(vec3(.20,.37,.16),vec3(.52,.63,.27),tuft*1.15-into*2.);
  vec3 rock=mix(vec3(.25,.22,.21),vec3(.66,.58,.50),tex);
  vec3 ld=mix(grass,rock,ss(.045,.085,into+(tex-.5)*.07));
  ld=mix(ld,ld*vec3(.95,.62,.60),dusk);
  ld=mix(ld,ld*vec3(.13,.18,.30),night);
  ld=mix(ld,vec3(dot(ld,vec3(.33)))*.55,storm*.8);
  c=mix(c,ld,land);
  float foam=ss(.022,.0,abs(u.y-bot+.004))*step(asp*.61,u.x)*ss(.35,.7,noise(vec2(u.x*40.+t*.6,t*.8)));
  c=mix(c,vec3(.93,.96,.97)*mix(1.,.35,night),foam*(.55+.4*storm));

  // the lighthouse
  vec2 L=vec2(asp*.815,H+.105), v=u-L;
  float hgt=.30, yy=v.y/hgt, wd=mix(.034,.021,clamp(yy,0.,1.));
  float tower=max(abs(v.x)-wd,max(-v.y-.03,v.y-hgt));
  float round_=v.x/wd, shade=.74+.34*sqrt(max(0.,1.-round_*round_*.95))*(.75-.35*round_);
  float band=step(.5,fract(yy*2.5+.02));
  vec3 tw=mix(vec3(.97,.95,.91),vec3(.84,.22,.16),band)*shade;
  float win=box(v-vec2(-.003,hgt*.5),vec2(.0035,.010));
  tw=mix(tw,mix(vec3(.18,.16,.18),vec3(1.,.8,.4),night),ss(px,0.,win));
  vec3 dim=mix(mix(vec3(1.),vec3(1.,.74,.66),dusk),vec3(.24,.30,.46),night)*mix(1.,.62,storm);
  c=mix(c,tw*dim,ss(px,0.,tower));
  float house=max(box(v-vec2(-.062,.012),vec2(.034,.026)),-1.);
  float roof=max(abs(v.x+.062)-(.066-v.y)*1.5,max(.036-v.y,v.y-.066));
  c=mix(c,vec3(.95,.93,.88)*dim*(.84+.16*step(v.x,-.05)),ss(px,0.,house));
  c=mix(c,vec3(.62,.20,.16)*dim,ss(px,0.,roof));
  c=mix(c,mix(vec3(.22,.22,.26),vec3(1.,.78,.40),max(night,storm)),ss(px,0.,box(v-vec2(-.070,.014),vec2(.006,.008))));
  float gal=box(v-vec2(0.,hgt+.004),vec2(.031,.006));
  c=mix(c,vec3(.20,.16,.17)*dim,ss(px,0.,gal));
  float room=box(v-vec2(0.,hgt+.030),vec2(.016,.022));
  vec3 lamp=mix(vec3(1.,.87,.55),vec3(1.,.20,.12),storm);
  float on=max(max(night,storm),dusk*.8);
  float beat=mix(1.,.55+.45*step(0.,sin(t*7.)),storm);
  c=mix(c,mix(vec3(.72,.84,.88)*dim,lamp*1.15*beat,on),ss(px,0.,room));
  c=mix(c,vec3(.20,.16,.17)*dim,ss(px,0.,min(box(v-vec2(0.,hgt+.030),vec2(.0014,.022)),box(v-vec2(0.,hgt+.030),vec2(.016,.0012)))));
  float dome=max(length(v-vec2(0.,hgt+.048))-.021,-(v.y-hgt-.050));
  c=mix(c,vec3(.72,.18,.14)*dim*(1.-round_*.12),ss(px,0.,min(dome,box(v-vec2(0.,hgt+.074),vec2(.0014,.012)))));

  // its beam
  vec2 r=u-L-vec2(0.,hgt+.030); float turn=cos(t*.55+2.6);
  float along=r.x*sign(turn), wedge=abs(r.y+along*.05)/(max(along,0.)*.13*(1.2-.4*abs(turn))+.006);
  float beam=step(0.,along)*exp(-wedge*wedge*2.2)*exp(-along*1.15)*ss(.05,.7,abs(turn));
  c+=lamp*on*beat*(beam*.60+.55*exp(-length(r)*22.)+.16*exp(-length(r)*5.));

  // rain and lightning
  vec2 rp=vec2(u.x+u.y*.22,u.y); float col=floor(rp.x*170.);
  float drop=step(.86,hash(vec2(col,1.)))*ss(.86,1.,fract(rp.y*1.5+t*(2.6+hash(vec2(col,4.)))+hash(vec2(col,2.))));
  c+=storm*drop*.20;
  c+=storm*vec3(.5,.55,.7)*step(.985,hash(vec2(floor(t*9.),5.)))*ss(H,1.,u.y);

  // grass at our feet
  float sway=sin(t*1.3*sqrt(wind)+u.x*5.)*(.006+.012*storm);
  float gx=u.x+sway*u.y*9., g1=noise(vec2(gx*95.,1.))*.075+fbm(vec2(u.x*3.,2.))*.10;
  float g2=noise(vec2(gx*150.+9.,4.))*.060+fbm(vec2(u.x*4.,6.))*.055;
  vec3 gc=mix(mix(vec3(.36,.47,.18),vec3(.50,.36,.22),dusk),vec3(.03,.06,.09),night);
  gc=mix(gc,vec3(.17,.21,.18)*mix(1.,.4,night),storm*.8);
  c=mix(c,gc*(.75+.5*noise(vec2(gx*120.,u.y*9.))),ss(px*2.,0.,u.y-g1));
  c=mix(c,gc*.62*(.75+.5*noise(vec2(gx*170.,u.y*9.))),ss(px*2.,0.,u.y-g2));

  c=clamp(c,0.,1.);
  c=mix(c,c*c*(3.-2.*c),.22);
  c+=(hash(gl_FragCoord.xy+fract(t))-.5)*.016;
  gl_FragColor=vec4(c,1.);
}`;

const STORM: Record<string, number> = { down: 1, straining: 0.6, recovering: 0.4 };

function paint(canvas: HTMLCanvasElement, dusk: number) {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { res: at("res"), t: at("t"), night: at("night"), storm: at("storm"), dusk: at("dusk") };

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wantNight = () => (document.documentElement.dataset.theme === "dark" ? 1 : 0);
  const wantStorm = () => STORM[peek().status] ?? 0;
  let night = wantNight();
  let storm = wantStorm();
  let clock = 14;
  let last = 0;
  let raf = 0;
  let seen = false;

  const frame = (now: number) => {
    raf = seen ? requestAnimationFrame(frame) : 0;
    // 30 frames a second is plenty for weather
    if (last && now - last < 30) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    const go = Math.min(1, dt * 1.8);
    const jump = still.matches;
    const n = wantNight();
    const s = wantStorm();
    // with reduced motion the picture only changes when the weather does
    if (jump && canvas.dataset.ready && n === night && s === storm) return;
    night = jump ? n : night + (n - night) * go;
    storm = jump ? s : storm + (s - storm) * go;
    if (!jump) clock += dt;
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.t, clock);
    gl.uniform1f(u.night, night);
    gl.uniform1f(u.storm, storm);
    gl.uniform1f(u.dusk, dusk);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.ready = "1";
  };

  const ro = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    delete canvas.dataset.ready;
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(canvas);
  return () => {
    seen = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
  };
}

export function Scene({ dusk = false, className = "" }: { dusk?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => paint(canvas.current!, dusk ? 1 : 0), [dusk]);
  return (
    <div className={`scene ${dusk ? "scene-dusk" : ""} ${className}`} aria-hidden="true">
      <canvas ref={canvas} className="size-full" />
    </div>
  );
}
