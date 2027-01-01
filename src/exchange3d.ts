// A trade you can see. Your side is on the left, the desk on the right. Digital dollars travel along the back lane,
// dollars along the front lane, in opposite directions, and each bar lands on the other side's stack.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { studio } from "./cards3d";
const N = 48, BW = 0.94, BH = 0.19, BD = 0.44, GO = 0.6, FLY = 1 - GO, TAU = Math.PI * 2;
const cl = (v: number) => Math.min(1, Math.max(0, v)), io = (v: number) => { v = cl(v); return v * v * v * (v * (6 * v - 15) + 10); }, rnd = (i: number) => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); };
/** Share of the trade that has left one side, and that has arrived on the other, at q from 0 to 1. */
export const sent = (q: number) => Math.round(cl(q / GO) * N) / N;
export const landed = (q: number) => Math.round(cl((q - FLY) / GO) * N) / N;
function face(text: string, base: string, ink: string, w: number, h: number) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},.035)`; g.fillRect(0, rnd(i) * h, w, 1); }
  g.strokeStyle = ink; g.globalAlpha = 0.55; g.lineWidth = h * 0.022; g.beginPath(); g.roundRect(h * 0.1, h * 0.1, w - h * 0.2, h * 0.8, h * 0.1); g.stroke(); g.globalAlpha = 1; g.fillStyle = ink; g.font = `600 ${h * 0.56}px "Geist",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h * 0.53); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function mountExchange(host: HTMLElement, coin: () => string) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.7; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; host.append(r.domElement);
  const s = new T.Scene(), env = studio(r, true), cam = new T.PerspectiveCamera(28, 1, 0.1, 80); s.environment = env;
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, far: 24 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; s.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 20), new T.ShadowMaterial({ opacity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const geo = new RoundedBoxGeometry(BW, BH, BD, 2, 0.022), junk: { dispose(): void }[] = [geo, env, floor.geometry, floor.material];
  const metal = (base: string, map?: T.Texture) => { const m = new T.MeshStandardMaterial({ color: map ? "#ffffff" : base, map: map ?? null, metalness: 0.72, roughness: 0.36 }); junk.push(m); return m; };
  const kind = (names: string[], base: string, ink: string) => { const maps = names.map((n) => [face(n, base, ink, 768, 360), face(n, base, ink, 768, 156)]), side = metal(base), top = metal(base, maps[0][0]), front = metal(base, maps[0][1]), m = new T.InstancedMesh(geo, [side, side, top, side, front, side], N); maps.flat().forEach((x) => junk.push(x)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); s.add(m); return { m, show: (i: number) => { if (top.map !== maps[i][0]) { top.map = maps[i][0]; front.map = maps[i][1]; } } }; };
  const blue = kind(["USDT", "USDC"], "#2f8fec", "#f2f9ff"), gold = kind(["$"], "#e9b455", "#3c2703");
  let W = 0, H = 0, gap = 2.6, cols = 3, rows = 2, mx = 0, slow = 0.016, soft = 1, since = 0; const o = new T.Object3D();
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; const slim = w < 600; r.setPixelRatio(Math.min(devicePixelRatio || 1, slim ? 2 : 1.6) * soft); r.setSize(w, h); cam.aspect = w / h;
    cols = slim ? 2 : 4; rows = 2; gap = slim ? 1.16 : 3.1; const need = slim ? 4.7 : 12.8, tall = slim ? 3.9 : 2.95, half = Math.tan((14 * Math.PI) / 180), far = Math.max(need / 2 / (half * cam.aspect), tall / 2 / half); const mid = slim ? 1.42 : 0.98; cam.position.set(0, mid + far * 0.3, far * 0.95); cam.lookAt(0, mid, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const edge = new T.Vector3(gap, 0, 0.6).project(cam).x * w / 2; (host.closest("section") ?? host).style.setProperty("--sx", `${edge.toFixed(1)}px`); // the labels stand under their stacks
  };
  /** Where bar n sits in a stack. side is -1 for yours, 1 for the desk; lane is -1 at the back, 1 in front. */
  const slot = (n: number, side: number, lane: number, v: T.Vector3) => { const per = cols * rows, y = Math.floor(n / per), i = n % per, c = i % cols, z = Math.floor(i / cols); v.set(side * gap + (c - (cols - 1) / 2) * (BW + 0.03) + (rnd(n + lane * 50 + side * 9) - 0.5) * 0.02, BH / 2 + y * (BH + 0.004), lane * (rows * BD * 0.5 + 0.17) + (z - (rows - 1) / 2) * (BD + 0.025)); };
  const a = new T.Vector3(), b = new T.Vector3(), lay = (m: T.InstancedMesh, from: number, lane: number, q: number, rise: number) => {
    for (let k = 0; k < N; k++) { slot(N - 1 - k, from, lane, a); slot(k, -from, lane, b); const u = cl((q - (k / N) * GO) / FLY), e = io(u), up = Math.sin(Math.PI * u); o.position.lerpVectors(a, b, e); o.position.y += up * (lane < 0 ? 0.95 : 0.4) + up * rnd(k) * 0.16; o.position.z += up * lane * 0.12; o.rotation.set(up * 0.35 * (rnd(k + 7) - 0.5), 0, -from * Math.sin(TAU * e) * 0.16); o.scale.setScalar(Math.max(0.001, io(rise * 2 - (k / N)))); o.updateMatrix(); m.setMatrixAt(k, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  return {
    /** q runs 0 to 1 through a trade. rise brings new stacks in, 0 to 1. */
    draw(q: number, sell: boolean, rise: number, t: number, d: number, p: { x: number; on: boolean }) {
      slow += ((d > 0 ? d : 0.016) - slow) * 0.05; if (slow > 0.03 && soft > 0.5 && t - since > 1.5) { soft = soft > 0.8 ? 0.7 : 0.5; since = t; W = 0; size(); }
      blue.show(coin() === "USDC" ? 1 : 0); const from = sell ? -1 : 1; lay(blue.m, from, -1, q, rise); lay(gold.m, -from, 1, q, rise); mx += ((p.on ? p.x - 0.5 : 0) - mx) * 0.05; s.rotation.y = mx * 0.16 + Math.sin(t * 0.35) * 0.02; r.render(s, cam);
    },
    stop() { ro.disconnect(); blue.m.dispose(); gold.m.dispose(); junk.forEach((x) => x.dispose()); r.dispose(); r.domElement.remove(); },
  };
}
