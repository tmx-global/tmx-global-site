// A globe that unrolls into a flat map as you scroll, with a country checker.
// The unroll bends the map around an ever larger cylinder: k = 1 is a globe, k = 0 a flat map.
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useScroll } from "../scroll";
import { geoArea, geoContains, geoGraticule10, geoInterpolate, geoPath, geoProjectionMutator } from "d3-geo";
import { feature } from "topojson-client";
import topo from "world-atlas/countries-110m.json";
import raw from "./data.json";
import { mountRelief } from "./relief";

type C = { n: string; a: string; c: string; id: string; p: number[]; s: number; x?: number };
const LIST = raw as C[];
const SHAPES = (feature(topo as any, (topo as any).objects.countries) as any).features.filter((f: any) => f.id !== "010" && f.id !== "260"); // no Antarctica, no uninhabited French southern islands
const BY = new Map(LIST.filter((c) => c.id).map((c) => [c.id, c]));
const own = (f: any) => BY.get(f.id) ?? BY.get(f.properties.name);
const YES = SHAPES.filter((f: any) => own(f) && !own(f)!.x), NO = SHAPES.filter((f: any) => own(f)?.x), REST = SHAPES.filter((f: any) => !own(f));
const group = (features: any[]) => ({ type: "FeatureCollection", features }) as any;
const GY = group(YES), GN = group(NO), GR = group(REST), GRID = geoGraticule10();
// Small islands get a thin edge. The full depth of the raised map is taller than they are, and turned them into dark smudges.
const SMALL = 80000 / 6371 ** 2, parts = (fs: any[], small: boolean) => ({ type: "MultiPolygon", coordinates: fs.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)).filter((c: any) => geoArea({ type: "Polygon", coordinates: c } as any) < SMALL === small) }) as any;
const BIG = [YES, NO, REST].map((x) => parts(x, false)), ISLES = [YES, NO, REST].map((x) => parts(x, true));
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const KEYS = LIST.map((c) => ({ c, n: plain(c.n), a: plain(c.a).split("|") }));
const find = (q: string) => {
  const s = plain(q); if (!s) return [];
  const rank = (k: (typeof KEYS)[0]) => (k.n === s || k.a.includes(s) ? 0 : k.n.startsWith(s) ? 1 : k.n.includes(" " + s) ? 2 : s.length > 2 && k.a.some((a) => a.startsWith(s)) ? 3 : 9);
  return KEYS.map((k) => ({ c: k.c, r: rank(k) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).slice(0, 6).map((x) => x.c);
};
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const near = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;

const unroll = geoProjectionMutator(((k: number) => {
  const lim = k > 0.5 ? Math.PI / (2 * k) : Math.PI;
  const f: any = (l: number, p: number) => { l = clamp(l, -lim, lim); return k < 1e-3 ? [l, p] : [(Math.sin(k * l) / k) * Math.cos(k * p), Math.sin(k * p) / k]; };
  f.invert = (x: number, y: number) => { if (k < 1e-3) return [x, y]; const p = Math.asin(y * k) / k; return [Math.asin((x * k) / Math.cos(k * p)) / k, p]; };
  return f;
}) as any) as any;

// Money routes drawn over the globe. A picture of reach between supported countries, not live payments.
const CITY: Record<string, [string, number, number]> = { ny: ["US", -74, 40.7], ldn: ["GB", -0.1, 51.5], sgp: ["SG", 103.8, 1.3], sao: ["BR", -46.6, -23.5], lis: ["PT", -9.1, 38.7], dxb: ["AE", 55.3, 25.2], tyo: ["JP", 139.7, 35.7], syd: ["AU", 151.2, -33.9], mex: ["MX", -99.1, 19.4], jnb: ["ZA", 28, -26.2], bog: ["CO", -74, 4.7], ber: ["DE", 13.4, 52.5], bom: ["IN", 72.9, 19.1], lax: ["US", -118.2, 34] };
const ROUTES = [["ny", "ldn"], ["ldn", "dxb"], ["dxb", "sgp"], ["sgp", "syd"], ["sgp", "tyo"], ["sao", "lis"], ["mex", "ny"], ["bog", "lis"], ["jnb", "ldn"], ["ber", "bom"], ["lax", "tyo"], ["sao", "jnb"]]
  .filter((r) => r.every((x) => { const c = LIST.find((c) => c.c === CITY[x][0]); return c && !c.x; })).map(([a, b]) => { const f = geoInterpolate([CITY[a][1], CITY[a][2]], [CITY[b][1], CITY[b][2]]); return Array.from({ length: 49 }, (_, i) => f(i / 48)); });
const TINY = LIST.filter((c) => c.s < 3000);
type Hit = { n: string; c?: C; f?: any };
export default function World() {
  const sec = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: sec, offset: ["start start", "end end"] });
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [hi, setHi] = useState(0), [pick, setPick] = useState<C | null>(null);
  const hits = useMemo(() => find(q), [q]), sel = useRef<C | null>(null), tip = useRef<HTMLDivElement>(null), [over, setOver] = useState<Hit | null>(null); sel.current = pick;
  const choose = (c: C) => { setPick(c); setQ(c.n); setOpen(false); };

  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!;
    let id = 0, on = false, w = 0, h = 0, d = 1, k = still ? 0 : 1, lon = still ? 0 : -20, lat = still ? 0 : 20, zoom = 1, cx = 0, cy = 0, last = 0, key = "", mx = -1, my = -1, was = "", hit: Hit | null = null;
    const size = () => { d = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; key = view = ""; for (const o of [base, top]) { o.e.width = c.width; o.e.height = c.height; } };
    // The country under the mouse. Places too small to draw are matched by their centre point.
    const look = (proj: any): Hit | null => {
      const at = proj.invert([mx, my]); if (!at || !isFinite(at[0]) || !isFinite(at[1])) return null;
      const back = proj(at); if (!back || Math.hypot(back[0] - mx, back[1] - my) > 2) return null;
      for (const t of TINY) { const a = proj(t.p); if (a && Math.hypot(a[0] - mx, a[1] - my) < 6 && Math.cos(((t.p[0] - at[0]) * Math.PI) / 180) > 0.5) return { n: t.n, c: t, f: SHAPES.find((f: any) => own(f) === t) }; }
      const f = SHAPES.find((f: any) => geoContains(f, at)); return f ? { n: own(f)?.n ?? f.properties.name, c: own(f), f } : null;
    };
    // Real mountains, valleys, rivers and lakes as soft light and shade, on the globe and on the map.
    const relief = mountRelief(innerWidth * Math.min(2, devicePixelRatio || 1) > 1500 ? "/terrain.webp" : "/terrain-s.webp", () => { key = view = ""; });
    // While the map lies still, its base and its terrain are drawn once and reused.
    const sheet = () => { const e = document.createElement("canvas"); return { e, x: e.getContext("2d")! }; }, base = sheet(), top = sheet();
    let pace = 16, light = 1, view = "", ready = false, shapes: Path2D[] = [], big: Path2D[] = [], isles: Path2D[] = [];
    let vx = 0, vy = 0, lift = 0, held: Hit | null = null;
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; mx = e.offsetX; my = e.offsetY; const b = c.parentElement!.getBoundingClientRect(); vx = e.clientX - b.left; vy = e.clientY - b.top; }, leave = () => { mx = my = -1; };
    // Tap or click picks the country under it, open water clears the choice.
    const click = (e: MouseEvent) => { const a = mx, z = my; mx = e.offsetX; my = e.offsetY; const t = projNow && look(projNow); mx = a; my = z; if (t?.c) choose(t.c); else if (!t) { setPick(null); setQ(""); } };
    let projNow: any = null;
    c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave); c.addEventListener("click", click);
    const frame = (now: number) => {
      id = on ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, (now - last) / 1000), s = sel.current, e = still ? 1 : 1 - Math.exp(-dt * 5); last = now;
      const u = still ? 1 : clamp((p.get() - 0.06) / 0.58), goal = 1 - u * u * (3 - 2 * u);
      k += (goal - k) * (still ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(goal - k) < 4e-4) k = goal;
      // Globe: turn to the country. Flat map: centre it and zoom in.
      if (s) { lon += (near(lon, k > 0.35 ? s.p[0] : 0) - lon) * e; lat += ((k > 0.35 ? s.p[1] : 0) - lat) * e; }
      else { if (k > 0.35) lon += hit ? 0 : dt * 9 * k; else lon += w < 820 ? (hit ? 0 : dt * 7) : (near(lon, 0) - lon) * e; lat += (20 * k - lat) * e; }
      const flat = clamp((0.35 - k) / 0.35), want = s ? 1 + flat * clamp(3000 / (s.s + 400), 0.5, w < 700 ? 3.6 : 2.4) : 1;
      zoom += (want - zoom) * e;
      
      // The globe nearly fills the height. On phones the flat map stays tall and drifts sideways instead of shrinking.
      const slim = w < 820, flatR = slim ? (h * 0.29) / 1.38 : Math.min((h * 0.47) / 1.38, (w * 0.5) / 3.14), ballR = slim ? Math.min(h * 0.29, w * 0.47) : Math.min(h * 0.375, w * 0.36), mix = clamp(k * 1.15);
      const R = (flatR + (ballR - flatR) * mix) * zoom;
      const tx = s ? -s.p[0] * (Math.PI / 180) * R * flat : 0, ty = s ? s.p[1] * (Math.PI / 180) * R * flat : 0;
      cx += (tx - cx) * e; cy += (ty - cy) * e;
      const now2 = [k, lon, lat, zoom, cx, cy].map((x) => x.toFixed(3)).join() + s?.n;
      const spot = now2 + mx + "," + my, moved = spot !== was; was = spot;
      if (still && now2 === key && !moved) return; key = now2;
      const proj = unroll(k).scale(R).translate([w * 0.5 + cx, h * (slim ? 0.67 : 0.47) + cy + (1 - k) * (R / zoom) * 0.12]).rotate([-lon, -lat]).precision(0.7); projNow = proj;
      const path = geoPath(proj, g);
      const deep = (slim ? 6 : 9) * flat * Math.min(1.6, zoom);
      if (moved) {
        const next = mx < 0 ? null : look(proj);
        if (next?.n !== hit?.n) { hit = next; setOver(next); c.style.cursor = next?.c ? "pointer" : ""; }
        if (hit && tip.current) tip.current.style.transform = `translate(${clamp(vx, 110, w - 110)}px,${vy - 22}px) translate(-50%,-100%)`;
      }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      if (k > 0.02) { g.globalAlpha = clamp(k * 1.6); const x0 = w * 0.5 + cx, y0 = h * (slim ? 0.67 : 0.47) + cy;
        if (k > 0.5) { const halo = g.createRadialGradient(x0, y0, R * 0.92, x0, y0, R * 1.32); halo.addColorStop(0, "#4aa8ee40"); halo.addColorStop(1, "#4aa8ee00"); g.globalAlpha = clamp((k - 0.5) * 2); g.fillStyle = halo; g.fillRect(0, 0, w, h); g.globalAlpha = clamp(k * 1.6); }
        const sea = g.createRadialGradient(x0 - R * 0.4, y0 - R * 0.5, R * 0.1, x0, y0, R * 1.5); sea.addColorStop(0, "#0e4070"); sea.addColorStop(1, "#050e1b"); g.beginPath(); path({ type: "Sphere" } as any); g.fillStyle = sea; g.fill(); g.globalAlpha = 1; }
      g.beginPath(); path(GRID); g.strokeStyle = "#6bbcff1c"; g.lineWidth = 0.7; g.stroke();
      
      const cut = (o: any) => { const t = new Path2D(); geoPath(proj, t as any)(o); return t; }, steady = now2 === view;
      if (!steady) { view = now2; ready = false; shapes = [GY, GN, GR].map(cut); big = deep > 0.5 ? BIG.map(cut) : []; isles = deep > 0.5 ? ISLES.map(cut) : []; }
      const land: [Path2D, string, string, string][] = [[shapes[0], s ? "#143b5e" : "#2a80c8", "#0c3157", "#07172a"], [shapes[1], s ? "#16273a" : "#2c425b", "#111e2e", "#07172a"], [shapes[2], "#15263a", "#0d1826", "#07172a"]];
      const at = (y: number, f: () => void) => { g.save(); g.translate(0, y); f(); g.restore(); };
      const under = (g: CanvasRenderingContext2D) => { const at = (y: number, f: () => void) => { g.save(); g.translate(0, y); f(); g.restore(); }; g.fillStyle = "#02070e"; for (const [y, a] of [[deep + 22, 0.22], [deep + 13, 0.3], [deep + 6, 0.4]]) { g.globalAlpha = a * flat; at(y, () => big.forEach((b) => g.fill(b))); } g.globalAlpha = 1; for (let y = deep; y > 0; y -= 1.5) at(y, () => land.forEach((l, i) => { g.fillStyle = l[2]; g.fill(big[i]); if (y <= 2.5) g.fill(isles[i]); })); };
      // While the globe turns, the terrain is drawn at normal rather than double sharpness, which nobody can see in motion. If frames run slow it goes lighter still.
      if (k > 0.02) pace += (dt * 1000 - pace) * 0.08; if (pace > 27) light = 0.5;
      const m = k > 0.02 ? Math.min(d, 1) * light : d, rise = relief.draw(Math.round(w * m), Math.round(h * m), (w * 0.5 + cx) * m, (h * (slim ? 0.67 : 0.47) + cy + (1 - k) * (R / zoom) * 0.12) * m, R * m, k, lon, lat);
      const terrain = (g: CanvasRenderingContext2D, shape: Path2D, a: number, y = 0) => { if (!rise) return; g.save(); g.translate(0, y); g.clip(shape); g.globalAlpha = a; g.drawImage(relief.e, 0, 0, w, h); g.restore(); };
      const hills = (g: CanvasRenderingContext2D) => { if (deep <= 0.5 && !s) { const all = new Path2D(); shapes.forEach((x) => all.addPath(x)); terrain(g, all, 0.9); return; } terrain(g, shapes[0], s ? 0.65 : 1); terrain(g, shapes[1], 0.7); terrain(g, shapes[2], 0.7); };
      if (steady && !ready && deep > 0.5) { for (const [o, f] of [[base, under], [top, hills]] as const) { o.x.setTransform(1, 0, 0, 1, 0, 0); o.x.clearRect(0, 0, c.width, c.height); o.x.setTransform(d, 0, 0, d, 0, 0); f(o.x); } ready = true; }
      if (deep > 0.5) { if (ready) g.drawImage(base.e, 0, 0, w, h); else under(g); }
      // A metal shimmer that never stops: one band of light leaves as the next one enters, on the globe and on the map.
      const ball = clamp((k - 0.2) / 0.5), long = (R * 2.5) * ball + Math.min(w, R * 6.3) * 0.9 * (1 - ball), mid = w * 0.5 + cx, go = still ? 0.4 : (now / 8500) % 1;
      const metal = (stops: [number, string][]) => { const x = mid + (go - 2) * long, m = g.createLinearGradient(x, 0, x + 3 * long, long * 0.95); for (let n = 0; n < 3; n++) for (const [at, col] of stops) m.addColorStop((n + at) / 3, col); return m; };
      const shine = metal([[0, "#2272b8"], [0.26, "#2272b8"], [0.4, "#3f9ae2"], [0.47, "#7cc5f8"], [0.5, "#aedcfc"], [0.53, "#7cc5f8"], [0.6, "#3f9ae2"], [0.74, "#1f69ac"], [1, "#2272b8"]]);
      land.forEach((l, i) => { g.fillStyle = !i && !s ? shine : l[1]; g.fill(l[0]); });
      if (ready) g.drawImage(top.e, 0, 0, w, h); else hills(g);
      // The same light glances off the sea and the rest of the ball while it is round.
      if (k > 0.05) { g.beginPath(); path({ type: "Sphere" } as any); g.globalAlpha = clamp(k * 1.4) * (s ? 0.5 : 1); g.fillStyle = metal([[0, "#bfe3ff00"], [0.34, "#bfe3ff00"], [0.5, "#d8eeff2e"], [0.66, "#bfe3ff00"], [1, "#bfe3ff00"]]); g.fill(); g.globalAlpha = 1; }
      land.forEach((l) => { g.strokeStyle = l[3]; g.lineWidth = 0.7; g.stroke(l[0]); });
      if (flat > 0.1) at(-0.8, () => { g.globalAlpha = 0.28 * flat * (s ? 0.4 : 1); g.strokeStyle = "#bfe3ff"; g.lineWidth = 0.6; g.stroke(land[0][0]); g.globalAlpha = 1; });
      // The country under the mouse, or the chosen one, rises out of the map.
      const raise = (f: any, top: string, wall: string, by: number) => { const t = cut(f); for (let y = 0; y < by; y += 1.5) at(-y, () => { g.fillStyle = wall; g.fill(t); }); at(-by, () => { g.fillStyle = top; g.fill(t); }); terrain(g, t, 0.9, -by); at(-by, () => { g.strokeStyle = "#e6f4ff"; g.lineWidth = 0.9; g.stroke(t); }); };
      if (hit) held = hit; lift += ((hit ? 1 : 0) - lift) * (still ? 1 : 1 - Math.exp(-dt * 11)); if (!hit && lift < 0.02) held = null;
      if (!s) { g.lineCap = "round"; ROUTES.forEach((r, i) => {
        if (flat > 0.1) { g.beginPath(); let b4: number[] | null = null; for (const q of r) { const a = proj(q); if (!a) { b4 = null; continue; } if (b4 && Math.abs(a[0] - b4[0]) < R) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); b4 = a; } g.strokeStyle = `rgba(2,10,20,${0.2 * flat})`; g.lineWidth = 2; g.stroke(); }
        const head = still ? 48 : ((now / 3600 + i * 0.37) % 1.35) * 48; let prev: number[] | null = null;
        for (let j = 0; j <= 48; j++) {
          const q = r[j], cosd = Math.sin((q[1] * Math.PI) / 180) * Math.sin((lat * Math.PI) / 180) + Math.cos((q[1] * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.cos(((q[0] - lon) * Math.PI) / 180);
          const a = k > 0.35 && cosd < 0.04 ? null : proj(q); if (!a) { prev = null; continue; }
          const pt = [a[0], a[1] - Math.sin((j / 48) * Math.PI) * R * (0.09 + 0.1 * flat)];
          if (prev && Math.abs(pt[0] - prev[0]) < R) { const d2 = head - j, hot = d2 >= 0 && d2 < 13 ? 1 - d2 / 13 : 0; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(pt[0], pt[1]); g.strokeStyle = hot ? `rgba(255,255,255,${0.25 + hot * 0.75})` : "rgba(190,226,255,.24)"; g.lineWidth = hot ? 1.2 + hot * 1.6 : 1; g.stroke(); }
          if (j === 0 || j === 48) { if (flat > 0.1) { const tall = (20 + (still ? 0 : Math.sin(now / 900 + i * 1.7 + j) * 8)) * flat, beam = g.createLinearGradient(0, a[1] - tall, 0, a[1]); beam.addColorStop(0, "#ffe3bd00"); beam.addColorStop(1, "#ffe3bd"); g.fillStyle = beam; g.fillRect(a[0] - 0.9, a[1] - tall, 1.8, tall); } g.beginPath(); g.arc(a[0], a[1], 5.5, 0, 7); g.fillStyle = "#ffc98540"; g.fill(); g.beginPath(); g.arc(a[0], a[1], 2.2, 0, 7); g.fillStyle = "#ffe3bd"; g.fill(); }
          prev = pt;
        }
      }); }
      if (held?.f) raise(held.f, held.c ? (held.c.x ? "#5f7590" : "#8fcbff") : "#3b4d63", held.c && !held.c.x ? "#1c64a4" : "#22344a", lift * deep * 1.1);
      if (s) {
        const f = SHAPES.find((f: any) => own(f) === s), col = s.x ? "#7f95b0" : "#4aa8ee"; if (f) raise(f, col, s.x ? "#33475e" : "#14548f", deep * 1.3);
        const far = ((near(0, s.p[0] - lon) * Math.PI) / 180) * k;
        if (Math.cos(far) * Math.cos(((s.p[1] - lat) * Math.PI) / 180 * k) > 0) {
          const [x, y0] = proj(s.p)!, y = y0 - deep * 1.3, t = still ? 0.4 : (now / 1800) % 1;
          g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = col; g.fill();
          g.beginPath(); g.arc(x, y, 7 + t * 26, 0, 7); g.globalAlpha = 1 - t; g.strokeStyle = col; g.lineWidth = 1.5; g.stroke(); g.globalAlpha = 1;
        }
      }
    };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const io = new IntersectionObserver((all) => { const x = all[all.length - 1]; on = x.isIntersecting; if (on && !id) { last = performance.now(); id = requestAnimationFrame(frame); } }); io.observe(c);
    return () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); c.removeEventListener("click", click); on = false; cancelAnimationFrame(id); ro.disconnect(); relief.stop(); io.disconnect(); };
  }, [p, still]);

  const show = open && !!q && hits.length > 0;
  return <section className="world" data-light="63,54,.9|50,68,.9" id="countries" ref={sec}><div className="hold">
    <canvas ref={cv} aria-hidden="true" />
    <div className="tip" ref={tip} data-on={over ? "" : undefined} aria-hidden="true"><strong>{over?.n}</strong><span data-no={over?.c?.x || !over?.c || undefined}>{!over ? "" : !over.c ? "Not listed" : over.c.x ? "Not supported" : "Supported"}</span></div>
    <div className="w"><div className="wbox"><div><h2>Check your country</h2><p className="lead">See if TMX cards are supported where you live.</p></div>
      <div className="check">
        <label htmlFor="country">Your country</label>
        <input id="country" value={q} placeholder="Start typing" autoComplete="off" role="combobox" aria-expanded={show} aria-controls="places" aria-autocomplete="list" aria-activedescendant={show ? `place${hi}` : undefined}
          onFocus={(e) => { setOpen(true); e.target.select(); }} onBlur={() => setOpen(false)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); setPick(null); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((n) => Math.min(hits.length - 1, n + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setHi((n) => Math.max(0, n - 1)); }
            if (e.key === "Enter" && hits[hi]) { e.preventDefault(); choose(hits[hi]); }
            if (e.key === "Escape") setOpen(false);
          }} />
        {show && <ul id="places" role="listbox" data-lenis-prevent>{hits.map((c, n) => <li key={c.c} id={`place${n}`} role="option" aria-selected={n === hi} onPointerDown={(e) => { e.preventDefault(); choose(c); }}>{c.n}</li>)}</ul>}
        <div className="verdict" aria-live="polite">
          {pick ? <><strong>{pick.x ? `Not supported in ${pick.n}` : `Supported in ${pick.n}`}</strong><p>{pick.x ? "TMX cards are not available there right now." : "You can apply for a TMX card. Approval depends on an identity check."}</p></>
            : q && !hits.length ? <p>No match for that name. Ask us at <a href="mailto:info@tmxglobal.io">info@tmxglobal.io</a>.</p>
            : <p className="key"><span><i /> Supported</span><span><i className="off" /> Not supported</span></p>}
        </div>
      </div></div></div>
  </div></section>;
}
