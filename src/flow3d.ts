// An OTC trade in points of light: a dollar amount pours into one ring, the desk, and comes out as USDT.
import * as T from "three";

/** Points spread evenly inside the drawn text, centred, in units where the text is two wide. */
function letters(lines: string[], n: number) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, font = '600 200px "Geist",sans-serif', gap = 190;
  g.font = font; g.letterSpacing = "-8px"; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 20;
  c.width = Math.ceil(w); c.height = gap * lines.length + 60; g.font = font; g.letterSpacing = "-8px"; g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach((l, i) => g.fillText(l, w / 2, 30 + gap * (i + 0.5)));
  const d = g.getImageData(0, 0, c.width, c.height).data, hits: number[] = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) hits.push((i - 3) / 4);
  const out = new Float32Array(n * 3), picks = Array.from({ length: n }, (_, i) => hits[Math.floor(((i + Math.random()) / n) * hits.length)]).sort((a, b) => (a % c.width) - (b % c.width));
  picks.forEach((h, i) => { out[i * 3] = (((h % c.width) + Math.random()) / c.width - 0.5) * 2; out[i * 3 + 1] = -((Math.floor(h / c.width) + Math.random()) / c.height - 0.5) * 2 * (c.height / c.width); out[i * 3 + 2] = (Math.random() - 0.5) * 0.05; });
  return out;
}
const VERT = `attribute vec3 to; attribute vec4 rnd; uniform float p,time,px,ring; uniform vec3 mouse; varying vec3 col; varying float a;
float ez(float x){return x*x*x*(x*(x*6.-15.)+10.);}
void main(){
  float dust=step(.93,rnd.w), t=clamp((p*1.5-(position.x*.5+.5)*.32-rnd.x*.18),0.,1.);
  float inn=ez(clamp(t/.46,0.,1.)), outt=ez(clamp((t-.54)/.46,0.,1.));
  float an=rnd.y*6.2832+time*(.5+rnd.z*.5)+t*7., tube=rnd.x*6.2832, r=ring*(1.+.16*cos(tube)*rnd.z);
  vec3 R=vec3(cos(an)*r,sin(an)*r*.5+sin(tube)*ring*.1*rnd.z,sin(an)*r*.8);
  vec3 q=mix(mix(position,R,inn),to,outt);
  float fly=inn*(1.-inn)*4.+outt*(1.-outt)*4.;
  q+=fly*.09*vec3(sin(time+rnd.x*30.),cos(time*1.2+rnd.y*30.),sin(rnd.z*40.));
  q+=.003*vec3(sin(time*1.6+rnd.x*50.),cos(time*1.4+rnd.y*50.),0.);
  vec3 far=vec3((rnd.x-.5)*4.4,(rnd.y-.5)*2.6+sin(time*.2+rnd.z*9.)*.05,(rnd.z-.5)*1.6); q=mix(q,far,dust);
  vec2 dm=q.xy-mouse.xy; float f=mouse.z*exp(-dot(dm,dm)*42.); q.xy+=normalize(dm+.0001)*f*.13; q.z+=f*.25;
  vec4 mv=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mv;
  gl_PointSize=px*(.75+rnd.z*.7+fly*.5)/-mv.z;
  col=mix(vec3(.86,.94,1.),vec3(.46,.72,1.),smoothstep(.35,.65,t)); col=mix(col,vec3(.29,.66,1.),clamp(inn-outt,0.,1.)*.7);
  a=mix(.45+.5*rnd.y,.3,dust);
}`;
const FRAG = `varying vec3 col; varying float a; void main(){float d=length(gl_PointCoord-.5); gl_FragColor=vec4(col,a*smoothstep(.5,.18,d)); }`;

/** `progress` runs 0 (dollars) to 1 (USDT). `lift` moves the figure up or down as a share of the height. */
export function mountFlow(host: HTMLElement, progress: () => number, lift = 0, still = false) {
  const small = host.clientWidth < 700, n = small ? 16000 : 42000, r = new T.WebGLRenderer({ alpha: true, antialias: false }), dpr = Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr);
  const geo = new T.BufferGeometry(), rnd = new Float32Array(n * 4).map(() => Math.random());
  geo.setAttribute("position", new T.BufferAttribute(letters(["$250,000"], n), 3)); geo.setAttribute("to", new T.BufferAttribute(letters(small ? ["250,000", "USDT"] : ["250,000 USDT"], n), 3)); geo.setAttribute("rnd", new T.BufferAttribute(rnd, 4));
  const mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { p: { value: 0 }, time: { value: 0 }, px: { value: 1 }, ring: { value: 0.5 }, mouse: { value: new T.Vector3(9, 9, 0) } } });
  const dots = new T.Points(geo, mat), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 20); dots.frustumCulled = false; scene.add(dots); host.append(r.domElement); r.domElement.style.cssText = "display:block;width:100%;height:100%";
  const u = mat.uniforms, tan = Math.tan(Math.PI / 12); let halfW = 1, halfH = 1, seen = true, id = 0, last = 0, want = 0;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    // The figure is two units wide. Fit it to the width, and never let it take more than about a third of the height.
    halfW = Math.max(small ? 1.12 : 1.16, (0.44 * w) / h / 0.62); halfH = halfW / cam.aspect; cam.position.z = halfH / tan; cam.updateProjectionMatrix(); dots.position.y = lift * 2 * halfH;
    u.px.value = ((w * dpr) / (halfW * 2)) * (small ? 0.0098 : 0.0052) * cam.position.z; u.ring.value = Math.min(0.78, halfH * 0.5);
  };
  const move = (e: PointerEvent) => { const b = host.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = 1 - ((e.clientY - b.top) / b.height) * 2; want = Math.abs(x) < 1 && Math.abs(y) < 1 && e.pointerType === "mouse" ? 1 : 0; u.mouse.value.x = x * halfW; u.mouse.value.y = y * halfH - dots.position.y; };
  const frame = (now: number) => { id = 0; if (!seen) return; u.time.value = still ? 0 : now / 1000; u.p.value += (progress() - u.p.value) * (last ? 0.14 : 1); last = now; u.mouse.value.z += (want - u.mouse.value.z) * 0.08; r.render(scene, cam); if (!still) id = requestAnimationFrame(frame); };
  const kick = () => { if (!id) id = requestAnimationFrame(frame); };
  const ro = new ResizeObserver(() => { size(); kick(); }), io = new IntersectionObserver((all) => { const x = all[all.length - 1]; seen = x.isIntersecting; if (seen) kick(); }); ro.observe(host); io.observe(host); if (!still) addEventListener("pointermove", move, { passive: true });
  return () => { seen = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); geo.dispose(); mat.dispose(); r.dispose(); r.domElement.remove(); };
}
/** Dollars, then USDT, then back, with a pause on each so both can be read. */
export const cycle = (ms: number) => { const s = (ms / 1000) % 14; return s < 2.4 ? 0 : s < 6.6 ? (s - 2.4) / 4.2 : s < 9.6 ? 1 : s < 13.8 ? 1 - (s - 9.6) / 4.2 : 0; };
