// One cloud of light that takes a new shape for each thing the account does: a globe, a card, two members, banknotes.
import * as T from "three";
import { geoEquirectangular, geoInterpolate, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import topo from "world-atlas/countries-110m.json";
const R = Math.random, TAU = Math.PI * 2;
function ink(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = g.strokeStyle = "#fff"; draw(g); const d = g.getImageData(0, 0, w, h).data, out: number[] = []; for (let i = 3; i < d.length; i += 4) if (R() * 255 < d[i]) out.push((i - 3) / 4); return out; }
const pick = (a: number[]) => a[Math.floor(R() * a.length)];
function globe(n: number) {
  const W = 1440, H = 720, land = ink(W, H, (g) => { const p = geoPath(geoEquirectangular().scale(W / TAU).translate([W / 2, H / 2]), g); g.beginPath(); p((feature(topo as any, (topo as any).objects.countries) as any)); g.fill(); }), out = new Float32Array(n * 3);
  const put = (i: number, lon: number, lat: number, r: number) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; out[i * 3] = Math.cos(b) * Math.sin(a) * r; out[i * 3 + 1] = Math.sin(b) * r; out[i * 3 + 2] = Math.cos(b) * Math.cos(a) * r; };
  const C: [number, number][] = [[-74, 40.7], [-0.1, 51.5], [55.3, 25.2], [103.8, 1.35], [139.7, 35.7], [-46.6, -23.5], [28, -26.2], [151.2, -33.9], [8.5, 47.4]], arcs = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [3, 7], [0, 8], [5, 6], [8, 2]].map(([a, b]) => geoInterpolate(C[a], C[b]));
  for (let i = 0; i < n; i++) { const u = R(); if (u < 0.72) { let k = pick(land), y = Math.floor(k / W); while (R() > Math.cos((y / H - 0.5) * Math.PI)) { k = pick(land); y = Math.floor(k / W); } put(i, ((k % W) / W) * 360 - 180, 90 - (y / H) * 180, 0.92); } else if (u < 0.92) { const t = R(), [a, b] = arcs[Math.floor(R() * arcs.length)](t); put(i, a, b, 0.92 + Math.sin(t * Math.PI) * 0.2 + R() * 0.006); } else { const z = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - z * z) * 0.915; out[i * 3] = Math.cos(a) * s; out[i * 3 + 1] = z * 0.915; out[i * 3 + 2] = Math.sin(a) * s; } }
  return out;
}
const flat = (n: number, hits: number[], w: number, h: number, scale: number, z: (i: number) => [number, number, number]) => { const out = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = pick(hits), [dx, dy, dz] = z(i); out[i * 3] = (((k % w) + R()) / w - 0.5) * scale + dx; out[i * 3 + 1] = -((Math.floor(k / w) + R()) / h - 0.5) * scale * (h / w) + dy; out[i * 3 + 2] = dz; } return out; };
function card(n: number) {
  const w = 1000, h = 630, hits = ink(w, h, (g) => { g.globalAlpha = 0.1; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 52); g.fill(); g.globalAlpha = 1; g.lineWidth = 9; g.stroke(); g.font = '600 150px "Geist",sans-serif'; g.letterSpacing = "-7px"; g.fillText("TMX", 70, 190); g.lineWidth = 8; g.beginPath(); g.roundRect(76, 262, 140, 104, 20); g.moveTo(76, 314); g.lineTo(216, 314); g.moveTo(146, 262); g.lineTo(146, 366); g.stroke(); [44, 74, 104].forEach((q) => { g.beginPath(); g.arc(820, 134, q, -0.75, 0.75); g.stroke(); }); g.font = '500 58px "Geist",sans-serif'; g.letterSpacing = "-1px"; g.fillText("Black", 74, 552); });
  return flat(n, hits, w, h, 2.05, () => [0, 0, (R() < 0.5 ? 1 : -1) * 0.018]);
}
function members(n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = R(), side = R() < 0.5 ? -1 : 1; let x, y, z;
    if (u < 0.62) { const q = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - q * q), r = R() < 0.35 ? 0.2 : 0.4; x = side * 0.68 + Math.cos(a) * s * r; y = q * r; z = Math.sin(a) * s * r; }
    else { const t = R(), k = Math.floor(R() * 9), a = (k / 9) * TAU, b = Math.sin(t * Math.PI) * 0.34; x = -0.68 + t * 1.36; y = Math.cos(a) * b + (R() - 0.5) * 0.012; z = Math.sin(a) * b + (R() - 0.5) * 0.012; }
    out.set([x, y, z], i * 3); } return out;
}
function notes(n: number) {
  const w = 1000, h = 460, hits = ink(w, h, (g) => { g.globalAlpha = 0.08; g.fillRect(8, 8, w - 16, h - 16); g.globalAlpha = 1; g.lineWidth = 8; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.stroke(); g.lineWidth = 4; g.beginPath(); g.roundRect(44, 44, w - 88, h - 88, 14); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h / 2, 132, 0, TAU); g.stroke(); g.textAlign = "center"; g.textBaseline = "middle"; g.font = '600 200px "Geist",sans-serif'; g.fillText("$", w / 2, h / 2 + 8); g.font = '600 70px "Geist",sans-serif'; [[110, 110], [w - 110, 110], [110, h - 106], [w - 110, h - 106]].forEach(([x, y]) => g.fillText("$", x, y)); });
  return flat(n, hits, w, h, 1.75, () => { const k = Math.pow(R(), 1.6) * 5 | 0; return [k * 0.075 - 0.13, k * 0.12 - 0.22, 0.34 - k * 0.19]; });
}
const VERT = `attribute vec3 to; attribute vec4 rnd; uniform float p,time,px,spin; uniform vec3 mouse; varying float a; varying vec3 col; varying float d;
float ez(float x){return x*x*x*(x*(x*6.-15.)+10.);}
void main(){ float t=ez(clamp(p*1.45-rnd.x*.45,0.,1.)), fly=t*(1.-t)*4.; vec3 q=mix(position,to,t);
  float an=fly*(1.2+rnd.z*1.6); q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz; q*=1.+fly*.28*(rnd.y-.2); q+=.004*vec3(sin(time*1.5+rnd.x*50.),cos(time*1.3+rnd.y*50.),sin(time+rnd.z*40.));
  float c=cos(spin),s=sin(spin); q.xz=mat2(c,-s,s,c)*q.xz; vec2 dm=q.xy-mouse.xy; q.xy+=normalize(dm+.0001)*mouse.z*exp(-dot(dm,dm)*30.)*.12;
  vec4 mv=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mv; d=q.z; gl_PointSize=px*(.7+rnd.z*.8+fly*.6)/-mv.z; float shimmer=.5+.5*sin(time*1.4+rnd.w*40.);
  col=mix(vec3(.30,.66,1.),vec3(.93,.97,1.),clamp(rnd.y*.7+q.z*.45+fly*.4,0.,1.)); a=(.35+.5*rnd.y+.15*shimmer)*mix(.22,1.,smoothstep(-.9,.35,q.z)); }`;
const FRAG = `varying float a; varying vec3 col; void main(){float d=length(gl_PointCoord-.5); gl_FragColor=vec4(col,a*smoothstep(.5,.15,d));}`;
export function mountMorph(host: HTMLElement, index: () => number, still = false) {
  const small = innerWidth < 821, n = small ? 15000 : 40000, shapes = [globe(n), card(n), members(n), notes(n)], r = new T.WebGLRenderer({ alpha: true }), dpr = Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr);
  const geo = new T.BufferGeometry(), from = new T.BufferAttribute(shapes[index()].slice(), 3), to = new T.BufferAttribute(shapes[index()].slice(), 3); geo.setAttribute("position", from); geo.setAttribute("to", to); geo.setAttribute("rnd", new T.BufferAttribute(new Float32Array(n * 4).map(R), 4));
  const mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { p: { value: 1 }, time: { value: 0 }, px: { value: 1 }, spin: { value: 0 }, mouse: { value: new T.Vector3(9, 9, 0) } } }), u = mat.uniforms, dots = new T.Points(geo, mat), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 30); dots.frustumCulled = false; scene.add(dots); host.append(r.domElement); r.domElement.style.cssText = "display:block;width:100%;height:100%";
  let cur = index(), id = 0, seen = true, last = 0, want = 0, hw = 1, hh = 1, spin = 0.3;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; hh = Math.max(1.12, 1.22 / cam.aspect); hw = hh * cam.aspect; cam.position.z = hh / Math.tan(Math.PI / 12); cam.updateProjectionMatrix(); u.px.value = ((h * dpr) / (hh * 2)) * (small ? 0.011 : 0.0074) * cam.position.z; };
  const move = (e: PointerEvent) => { const b = host.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = 1 - ((e.clientY - b.top) / b.height) * 2; want = Math.abs(x) < 1 && Math.abs(y) < 1 && e.pointerType === "mouse" ? 1 : 0; u.mouse.value.x = x * hw; u.mouse.value.y = y * hh; };
  const frame = (now: number) => { id = 0; if (!seen) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; const next = index();
    if (next !== cur && u.p.value >= 1) { from.array.set(shapes[cur]); to.array.set(shapes[next]); from.needsUpdate = to.needsUpdate = true; u.p.value = still ? 1 : 0; cur = next; }
    u.p.value = Math.min(1, u.p.value + dt / (next !== cur ? 0.7 : 1.5)); if (!still) u.time.value = now / 1000; u.mouse.value.z += (want - u.mouse.value.z) * 0.08;
    const goal = cur === 0 ? now / 5200 : [0, -0.42, 0.22, -0.4][cur] + (still ? 0 : Math.sin(now / 1900) * 0.2); if (cur === 0 && !still) { spin += dt * 0.19; } else { const g = still && cur === 0 ? 0.3 : goal, k = Math.round((spin - g) / TAU) * TAU; spin += (g + k - spin) * (still ? 1 : 0.05); } u.spin.value = -spin; dots.rotation.x = cur === 0 ? 0.25 : 0.12;
    r.render(scene, cam); id = requestAnimationFrame(frame); };
  const kick = () => { if (!id) id = requestAnimationFrame(frame); }, ro = new ResizeObserver(() => { size(); kick(); }), io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; last = 0; if (seen) kick(); }); ro.observe(host); io.observe(host); if (!still) addEventListener("pointermove", move, { passive: true });
  return () => { seen = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); geo.dispose(); mat.dispose(); r.dispose(); r.domElement.remove(); };
}
