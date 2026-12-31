// One metal coin: the digital asset on the front, dollars on the back. It turns slowly and spins when the converter changes.
import * as T from "three";
import { studio } from "./cards3d";
const S = 1024, C = S / 2;
function face(sym: "USDT" | "USDC" | "USD") {
  const a = document.createElement("canvas"); a.width = a.height = S; const g = a.getContext("2d")!; g.fillStyle = "#808080"; g.fillRect(0, 0, S, S);
  const ring = (r: number, w: number, c: string) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(C, C, r, 0, 7); g.stroke(); };
  for (let r = 356; r > 0; r -= 3) ring(r, 1.2, r % 2 ? "#8a8a8a" : "#7a7a7a");
  ring(488, 34, "#e6e6e6"); ring(376, 6, "#d8d8d8");
  for (let i = 0; i < 120; i++) { const t = (i / 120) * Math.PI * 2; g.fillStyle = "#c4c4c4"; g.beginPath(); g.arc(C + Math.cos(t) * 460, C + Math.sin(t) * 460, 4.5, 0, 7); g.fill(); }
  g.fillStyle = g.strokeStyle = "#f2f2f2"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '600 46px "Geist",sans-serif';
  const word = sym === "USD" ? "DOLLARS" : sym; for (let k = 0; k < (sym === "USD" ? 3 : 4); k++) { const n = sym === "USD" ? 3 : 4, mid = (k / n) * Math.PI * 2; [...word].forEach((ch, i) => { const t = mid + (i - (word.length - 1) / 2) * 0.1; g.save(); g.translate(C + Math.sin(t) * 417, C - Math.cos(t) * 417); g.rotate(t); g.fillText(ch, 0, 0); g.restore(); }); }
  if (sym === "USDT") { g.fillRect(C - 170, C - 190, 340, 74); g.fillRect(C - 38, C - 190, 76, 400); g.lineWidth = 30; g.beginPath(); g.ellipse(C, C - 10, 222, 50, 0, 0, 7); g.stroke(); }
  else { g.font = `600 ${sym === "USD" ? 520 : 390}px "Geist",sans-serif`; g.fillText("$", C, C + (sym === "USD" ? 28 : 22)); if (sym === "USDC") { g.lineWidth = 42; g.beginPath(); g.arc(C, C, 262, 2.2, 4.08); g.stroke(); g.beginPath(); g.arc(C, C, 262, -0.94, 0.94); g.stroke(); } }
  const t = new T.CanvasTexture(a); t.anisotropy = 8; t.center.set(0.5, 0.5); return t;
}
export function mountCoin(host: HTMLElement, still: boolean) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; host.append(r.domElement);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 50); cam.position.z = 6.4; s.environment = studio(r, true);
  const maps = { USDT: face("USDT"), USDC: face("USDC"), USD: face("USD") }, metal = (c: string, m?: T.Texture) => new T.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 0.34, bumpMap: m ?? null, bumpScale: 5, clearcoat: 0.35, clearcoatRoughness: 0.2 });
  const front = metal("#7fbdf0", maps.USDT), back = metal("#f3cf8c", maps.USD), edge = metal("#c6d3df"), coin = new T.Group();
  const H = 0.075, disc = (m: T.Material, z: number, y: number) => { const o = new T.Mesh(new T.CircleGeometry(1.02, 128), m); o.position.z = z; o.rotation.y = y; coin.add(o); }; disc(front, H, 0); disc(back, -H, Math.PI);
  const n = 180, rim = new T.CylinderGeometry(1.05, 1.05, H * 2 - 0.03, n * 2, 1, true), q = rim.attributes.position; for (let i = 0; i < q.count; i++) { const k = i % (n * 2 + 1), f = k % 2 ? 0.984 : 1; q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); } rim.computeVertexNormals(); const side = new T.Mesh(rim, edge); side.rotation.x = Math.PI / 2; coin.add(side);
  for (const z of [1, -1]) { const b = new T.Mesh(new T.TorusGeometry(1.03, 0.022, 10, 160), edge); b.position.z = z * (H - 0.012); coin.add(b); }
  const key = new T.DirectionalLight("#bfe2ff", 2.4); key.position.set(0.4, 4, 3); const fill = new T.DirectionalLight("#fff4e0", 2.6); fill.position.set(-1.6, 1.2, 6); s.add(coin, key, fill);
  let run = false, id = 0, a = -0.5, v = 0, last = 0, mx = 0, my = 0, sx = 0, sy = 0;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); };
  const draw = () => { sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06; coin.rotation.set(0.1 + sy * 0.22, a + sx * 0.3, -0.06); coin.position.y = still ? 0 : Math.sin(a * 0.9) * 0.035; r.render(s, cam); };
  // It lingers when a face is toward the viewer and passes quickly through the thin edge.
  const loop = (t: number) => { if (!run) return; const d = Math.min(0.05, (t - last) / 1000 || 0); last = t; v *= Math.exp(-d * 1.5); a += d * (0.34 + 1.5 * Math.pow(Math.abs(Math.sin(a)), 2) + v); draw(); id = requestAnimationFrame(loop); };
  const move = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
  const ro = new ResizeObserver(size); ro.observe(host); const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; cancelAnimationFrame(id); run = e.isIntersecting && !still; last = 0; if (run) id = requestAnimationFrame(loop); }); io.observe(host); if (!still) addEventListener("pointermove", move, { passive: true });
  return { set(k: "USDT" | "USDC") { if (front.bumpMap !== maps[k]) { front.bumpMap = maps[k]; front.color.set(k === "USDT" ? "#7fbdf0" : "#4f9bea"); this.kick(9); } if (still) draw(); }, kick(x = 4) { if (!still) v = Math.min(12, v + x); }, stop() { run = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); r.dispose(); r.domElement.remove(); } };
}
