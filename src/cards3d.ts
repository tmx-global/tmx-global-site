// Live metal cards. One studio environment, no neon. Used by the hero fan and the pinned membership sequence.
import * as T from "three";
const LOOK = {
  Black: { base: "#1b1d21", ink: "#c9ced6", chip: "#c8ccd2", rough: 92 },
  Signature: { base: "#0b4fa8", ink: "#eaf3ff", chip: "#d6dbe2", rough: 88 },
  Gold: { base: "#c3a878", ink: "#3a2c12", chip: "#efe3c6", rough: 86 },
  Core: { base: "#a4a9b1", ink: "#2a2e35", chip: "#e8eaee", rough: 84 },
};
const CW = 8.56, CH = 5.398, TH = 0.09;

export function studio(r: T.WebGLRenderer, dark: boolean) {
  const s = new T.Scene();
  s.background = new T.Color(dark ? 0x39434f : 0x8d949c);
  const light = (w: number, h: number, x: number, y: number, z: number, i: number) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  light(16, 5, -5, 9, 5, dark ? 5 : 6); light(3, 14, 11, 2, 5, 4); light(12, 2, -9, -1, 7, 1.6);
  light(9, 4, 2, 3, -10, 0.1); light(8, 6, 3, -8, 6, 0.15);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, 0.03).texture;
  p.dispose();
  return t;
}

export function paint(tier: keyof typeof LOOK) {
  const c = LOOK[tier], W = 1536, H = 968, k = W / 2048;
  const [a, b] = [0, 1].map(() => { const e = document.createElement("canvas"); e.width = W; e.height = H; return e; });
  const g = a.getContext("2d")!, q = b.getContext("2d")!;
  g.fillStyle = c.base; g.fillRect(0, 0, W, H);
  q.fillStyle = `rgb(0,${c.rough},255)`; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 3600; i++) {
    q.fillStyle = `rgba(0,${(c.rough + (Math.random() - 0.5) * 46) | 0},255,.35)`;
    q.fillRect(Math.random() * W - W / 2, Math.random() * H, W * (0.3 + Math.random()), 1);
  }
  g.scale(k, k); q.scale(k, k);
  for (const [x, s] of [[g, c.ink], [q, "rgb(0,120,0)"]] as const) {
    x.fillStyle = x.strokeStyle = s;
    x.font = '600 210px "Geist",sans-serif'; x.letterSpacing = "-6px"; x.fillText("TMX", 140, 300);
    x.font = '400 74px "Geist",sans-serif'; x.letterSpacing = "0px"; x.fillText(tier, 146, 1150);
    x.lineWidth = 11; x.lineCap = "round";
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(1720, 228, 34 + i * 36, -0.75, 0.75); x.stroke(); }
  }
  const X = 150, Y = 520, w = 270, h = 206;
  for (const [x, f, l] of [[g, c.chip, "#00000088"], [q, "rgb(0,110,120)", "rgb(0,170,255)"]] as const) {
    x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, w, h, 34); x.fill();
    x.strokeStyle = l; x.lineWidth = 5; x.beginPath(); x.roundRect(X + 88, Y + 52, 94, 102, 20);
    for (const p of [Y + 68, Y + 138]) { x.moveTo(X, p); x.lineTo(X + 88, p); x.moveTo(X + 182, p); x.lineTo(X + w, p); }
    x.moveTo(X + 135, Y); x.lineTo(X + 135, Y + 52); x.moveTo(X + 135, Y + 154); x.lineTo(X + 135, Y + h); x.stroke();
  }
  return [a, b].map((e, i) => { const t = new T.CanvasTexture(e); t.anisotropy = 8; if (!i) t.colorSpace = T.SRGBColorSpace; return t; });
}

function plate() {
  const s = new T.Shape(), r = 0.32, w = CW / 2, h = CH / 2;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const e = new T.ExtrudeGeometry(s, { depth: TH, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 20 });
  const p = e.attributes.position, u = e.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + w) / CW, (p.getY(i) + h) / CH);
  return e;
}

/** mode "fan": all four spread out. mode "reel": progress() 0..3 brings one tier at a time to the front. mode "macro": progress() 0..1 turns the Black card, always whole and in frame. */
let dealt = false; // the four cards are dealt in once per visit, then simply there when you scroll back
export function mountCards(host: HTMLElement, mode: "fan" | "reel" | "macro", progress: () => number, onReady: () => void) {
  const macro = mode === "macro", dark = mode !== "fan", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = dark ? 1.1 : 1;
  r.shadowMap.enabled = !dark; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), env = studio(r, dark); scene.environment = env; if (macro) scene.environmentRotation.x = 0.35; // lets light sweep across the brushed face as it turns
  const cam = new T.PerspectiveCamera(24, 1, 0.1, 200);
  const sun = new T.DirectionalLight(0xffffff, 1.2);
  sun.position.set(-7, 14, 12); sun.castShadow = !dark; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 8; sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); scene.add(sun);
  const geo = plate(), all = new T.Group(); scene.add(all);
  const order = macro ? (["Black"] as const) : dark ? (["Core", "Signature", "Gold", "Black"] as const) : (["Core", "Gold", "Signature", "Black"] as const);
  const junk: { dispose(): void }[] = [geo, env];
  const cards = order.map((t) => {
    const [map, rm] = paint(t);
    const face = new T.MeshPhysicalMaterial({ map, roughnessMap: rm, metalnessMap: rm, metalness: 1, roughness: 1, anisotropy: 0.55 });
    const edge = new T.MeshPhysicalMaterial({ color: t === "Black" ? "#9aa0a8" : LOOK[t].base, metalness: 1, roughness: 0.18 });
    const m = new T.Mesh(geo, [face, edge]); m.castShadow = m.receiveShadow = !dark; all.add(m); junk.push(map, rm, face, edge);
    return m;
  });
  host.appendChild(r.domElement); r.domElement.setAttribute("aria-hidden", "true");
  let px = 0, py = 0, mx = 0, my = 0, cur = progress(), seen = true, id = 0, born = 0, last = 0, told = false; const shown = dealt || calm;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h;
    cam.position.set(0, dark ? 0 : 1.2, macro ? Math.max(18, 23.5 / cam.aspect) : dark ? Math.max(20, 27 / cam.aspect) : 37 * 1.4); cam.lookAt(0, dark ? 0 : 0.3, 0); cam.updateProjectionMatrix();
  };
  const move = (e: PointerEvent) => { px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1; };
  const frame = (now: number) => {
    id = seen ? requestAnimationFrame(frame) : 0;
    born ||= now; const t = (now - born) / 1000, dt = Math.min((now - (last || now)) / 1000, 0.1); last = now;
    const e = 1 - Math.exp(-dt * 5); mx += (px - mx) * e; my += (py - my) * e; cur += (progress() - cur) * (1 - Math.exp(-dt * 7));
    if (macro) {
      const m = cards[0], k = cur * cur * (3 - 2 * cur), sway = calm ? 0 : Math.sin(t * 0.45);
      m.position.set(0, sway * 0.08, 0);
      m.rotation.set(-0.34 + k * 0.16 + my * 0.08 + sway * 0.03, 0.62 - k * 0.96 + mx * 0.18 + sway * 0.05, 0.16 - k * 0.1);
    } else if (dark) cards.forEach((m, i) => {
      const o = i - cur, a = Math.abs(o); m.visible = a < 0.97;
      m.position.set(o * 1.4, -o * 9.5, -a * 5);
      m.rotation.set(-0.42 + o * 1.15 + my * 0.1 + Math.sin(t * 0.7) * 0.025, 0.3 + o * 0.5 + mx * 0.28, 0.1 - o * 0.25);
    });
    else cards.forEach((m, i) => {
      const k = shown ? 1 : 1 - Math.pow(1 - Math.min(Math.max((t - 0.15 - i * 0.13) / 1.3, 0), 1), 4), s = 1 + cur * 0.55;
      m.position.set((2.1 - i * 1.4) * s - 0.3, (3.6 - i * 2.35) * s - (1 - k) * 13 + Math.sin(t * 0.8 + i * 0.7) * 0.1, (-5 + i * 2.75) * s);
      m.rotation.set(-0.62 + (1 - k) * 1.1 + my * 0.07, 0.34 + mx * 0.16 - cur * 0.5, 0.2 + (1 - k) * 0.35);
    });
    r.render(scene, cam); if (!told) { told = true; onReady(); }
  };
  const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; last = 0; if (seen && !id) id = requestAnimationFrame(frame); }, { rootMargin: "80px" });
  const ro = new ResizeObserver(size); size(); ro.observe(host); io.observe(host); addEventListener("pointermove", move, { passive: true });
  // A second check while scrolling, so the cards can never sit still on screen.
  const wake = () => { if (id) return; const b = host.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) { seen = true; last = 0; id = requestAnimationFrame(frame); } };
  addEventListener("scroll", wake, { passive: true });
  id = requestAnimationFrame(frame);
  return () => { removeEventListener("scroll", wake); if (mode === "fan") dealt = true; cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); junk.forEach((d) => d.dispose()); r.dispose(); r.forceContextLoss(); r.domElement.remove(); };
}
