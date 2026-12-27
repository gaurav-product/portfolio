/**
 * The light inside OS: one small WebGL shader, no library. Loaded the first time he has something to show.
 * It draws only while he is open or under the pointer, stops when the tab is hidden or he is off the screen,
 * and draws at a lower resolution on a device that cannot keep 50 frames per second.
 * With reduced motion it draws one still picture for each state.
 */
export type Look = "idle" | "listen" | "think" | "speak" | "happy" | "sorry";
type RGB = [number, number, number];
const TINT: Record<Look, RGB> = { idle: [.7, .9, .5], listen: [.5, .76, 1], think: [.74, .64, 1], speak: [.7, .95, .42], happy: [.72, 1, .35], sorry: [1, .8, .52] };
const CALM: Partial<Record<Look, number>> = { think: .5, happy: .4 };
const SPEED: Partial<Record<Look, number>> = { think: 3, idle: .8 };

const VERTEX = "attribute vec2 a;varying vec2 v;void main(){v=a*1.25;gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `precision highp float;varying vec2 v;uniform float t,e,dark,px;uniform vec3 c;
float blob(vec2 p,vec2 o,float r){return exp(-dot(p-o,p-o)/(r*r));}
void main(){
 vec2 p=v;float a=atan(p.y,p.x);
 float R=.90+e*.016*sin(a*2.+t*2.2)+e*.018*sin(a*3.-t*2.8),r=length(p)/R;
 float w=max(.0135,2.2/px),alpha=1.-smoothstep(1.-w,1.+w,r),z=sqrt(max(0.,1.-r*r));
 vec2 q=p*(1.-.34*z);q+=.16*vec2(sin(q.y*3.1+t*.9),cos(q.x*2.7-t*.8));
 vec3 col=mix(vec3(.985,.995,.985),vec3(.86,.92,.90),smoothstep(-.9,.9,-p.y));float s=.5+.25*e;
 col=mix(col,vec3(.62,.83,.98),.75*blob(q,vec2(.55*cos(t*.55),.50*sin(t*.47)+.1),s));
 col=mix(col,vec3(.80,.74,.99),.72*blob(q,vec2(.6*cos(t*.43+2.2),.55*sin(t*.6+2.)),s));
 col=mix(col,vec3(1.,.87,.68),.6*blob(q,vec2(.6*cos(t*.38+4.1),.6*sin(t*.5+4.4)),s*.9));
 col=mix(col,c,(.62+.3*e)*blob(q,vec2(.22*sin(t*.7),-.52+.15*cos(t*.6)),.52+.2*e));
 col=mix(col,vec3(1.),.22*blob(p,vec2(0.,.12),.5));
 col=mix(col,c*.72+.1,pow(1.-z,2.6)*.55);
 col+=smoothstep(.80,.93,r)*(1.-smoothstep(.93,.985,r))*(.30+.25*sin(a*2.+.9));
 col=mix(col,vec3(.12,.20,.16),smoothstep(.97-w,1.,r)*mix(.34,.10,dark));
 vec2 h=(p-vec2(-.30,.56))*mat2(.86,-.5,.5,.86);
 col=mix(col,vec3(1.),.95*(1.-smoothstep(.5,1.,length(h/vec2(.34,.13)))));
 col=mix(col,vec3(1.),.85*(1.-smoothstep(.4,1.,length((p-vec2(.50,.44))/vec2(.065,.055)))));
 col+=c*.30*blob(p,vec2(.18,-.74),.24);
 float halo=(1.-alpha)*exp(-max(0.,r-1.)*13.)*(.20+.55*e)*(1.-smoothstep(1.1,1.24,length(p)));
 gl_FragColor=vec4(col*alpha+c*halo*mix(.8,1.,dark),alpha+halo*mix(.6,.75,dark));}`;

function painter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a"); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const time = at("t"), energy = at("e"), tint = at("c"), dark = at("dark"), across = at("px");
  return {
    size(px: number) { canvas.width = canvas.height = px; gl.viewport(0, 0, px, px); gl.uniform1f(across, px); },
    draw(t: number, e: number, c: RGB) {
      gl.uniform1f(time, t); gl.uniform1f(energy, e); gl.uniform3fv(tint, c);
      gl.uniform1f(dark, document.documentElement.dataset.theme === "dark" ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

export type Ball = ReturnType<typeof makeBall>;

export function makeBall(host: HTMLElement) {
  const canvas = document.createElement("canvas"), paint = painter(canvas);
  if (paint) host.querySelector(".os-glass")!.after(canvas);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const look = () => host.dataset.look as Look;
  let raf = 0, last = 0, t = 0, energy = .15, sharp = 1, frames = 0, spent = 0, on = false, seen = true, resting: ReturnType<typeof setTimeout> | undefined;
  let tint = TINT[look()];
  const size = () => paint?.size(Math.round(host.offsetWidth * 1.25 * Math.min(2, devicePixelRatio) * sharp));
  const draw = () => paint?.draw(t, energy, tint);
  size();

  const frame = (now: number) => {
    raf = 0;
    const gap = last ? now - last : 16, d = Math.min(.05, gap / 1000), l = look();
    last = now; t += d * (SPEED[l] ?? 1.5);
    const goal = l === "listen" || l === "speak" ? .35 + .35 * Math.abs(Math.sin(now / 170) * Math.sin(now / 410 + 1)) : CALM[l] ?? .14;
    energy += (goal - energy) * .14;
    tint = tint.map((x, i) => x + (TINT[l][i] - x) * .08) as RGB;
    host.style.setProperty("--e", energy.toFixed(2));
    host.style.setProperty("--e2", (energy * (.6 + .5 * Math.sin(now / 130))).toFixed(2));
    draw();
    // under 50 frames per second for almost a second: draw fewer pixels
    if (gap < 200) { spent += gap; frames++; }
    if (frames === 40) { if (spent / frames > 20 && sharp > .5) { sharp *= .75; size(); draw(); } frames = spent = 0; }
    go();
  };
  /** One picture, no movement: reduced motion, or a change while he rests. */
  const still = () => { tint = TINT[look()]; energy = CALM[look()] ?? .14; draw(); };
  const go = () => {
    if (reduced.matches) { still(); return; }
    if (on && seen && !document.hidden) raf ||= requestAnimationFrame(frame); else last = 0;
  };
  // a slow phone sends "off screen" and "on screen" in one list: the last one is true now
  const watch = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((list) => { seen = list.at(-1)!.isIntersecting; go(); });
  watch?.observe(host);
  const lost = () => { delete host.dataset.drawn; };
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", go);
  addEventListener("gos:theme", draw);
  draw();
  if (paint) host.dataset.drawn = ""; // the canvas covers the still picture

  return {
    run() { clearTimeout(resting); on = true; go(); },
    /** He settles for a moment, then nothing is drawn any more. */
    rest() { clearTimeout(resting); resting = setTimeout(() => { on = false; }, 900); },
    look: go,
    /** One spoken word: the eyes open a little more. */
    word() { energy = Math.min(1, energy + .3); },
    end() {
      on = false; clearTimeout(resting); cancelAnimationFrame(raf); watch?.disconnect();
      canvas.removeEventListener("webglcontextlost", lost); document.removeEventListener("visibilitychange", go); removeEventListener("gos:theme", draw);
      paint?.end(); canvas.remove(); lost();
    },
  };
}
