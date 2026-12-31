// A globe that unrolls into a flat map as you scroll, with a country checker.
// The unroll bends the map around an ever larger cylinder: k = 1 is a globe, k = 0 a flat map.
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useScroll } from "../scroll";
import { geoContains, geoGraticule10, geoInterpolate, geoPath, geoProjectionMutator } from "d3-geo";
import { feature } from "topojson-client";
import topo from "world-atlas/countries-110m.json";
import raw from "./data.json";

type C = { n: string; a: string; c: string; id: string; p: number[]; s: number; x?: number };
const LIST = raw as C[];
const SHAPES = (feature(topo as any, (topo as any).objects.countries) as any).features.filter((f: any) => f.id !== "010");
const BY = new Map(LIST.filter((c) => c.id).map((c) => [c.id, c]));
const own = (f: any) => BY.get(f.id) ?? BY.get(f.properties.name);
const YES = SHAPES.filter((f: any) => own(f) && !own(f)!.x), NO = SHAPES.filter((f: any) => own(f)?.x), REST = SHAPES.filter((f: any) => !own(f));
const group = (features: any[]) => ({ type: "FeatureCollection", features }) as any;
const GY = group(YES), GN = group(NO), GR = group(REST), GRID = geoGraticule10();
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
    const size = () => { d = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; key = ""; };
    // The country under the mouse. Places too small to draw are matched by their centre point.
    const look = (proj: any): Hit | null => {
      const at = proj.invert([mx, my]); if (!at || !isFinite(at[0]) || !isFinite(at[1])) return null;
      const back = proj(at); if (!back || Math.hypot(back[0] - mx, back[1] - my) > 2) return null;
      for (const t of TINY) { const a = proj(t.p); if (a && Math.hypot(a[0] - mx, a[1] - my) < 6 && Math.cos(((t.p[0] - at[0]) * Math.PI) / 180) > 0.5) return { n: t.n, c: t, f: SHAPES.find((f: any) => own(f) === t) }; }
      const f = SHAPES.find((f: any) => geoContains(f, at)); return f ? { n: own(f)?.n ?? f.properties.name, c: own(f), f } : null;
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; const b = c.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, leave = () => { mx = my = -1; };
    // Tap or click picks the country under it, open water clears the choice.
    const click = (e: MouseEvent) => { const b = c.getBoundingClientRect(), a = mx, z = my; mx = e.clientX - b.left; my = e.clientY - b.top; const t = projNow && look(projNow); mx = a; my = z; if (t?.c) choose(t.c); else if (!t) { setPick(null); setQ(""); } };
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
      const slim = w < 820, flatR = slim ? (h * 0.29) / 1.38 : Math.min((h * 0.47) / 1.38, (w * 0.5) / 3.14), ballR = slim ? Math.min(h * 0.29, w * 0.47) : Math.min(h * 0.455, w * 0.36), mix = clamp(k * 1.15);
      const R = (flatR + (ballR - flatR) * mix) * zoom;
      const tx = s ? -s.p[0] * (Math.PI / 180) * R * flat : 0, ty = s ? s.p[1] * (Math.PI / 180) * R * flat : 0;
      cx += (tx - cx) * e; cy += (ty - cy) * e;
      const now2 = [k, lon, lat, zoom, cx, cy].map((x) => x.toFixed(3)).join() + s?.n;
      const spot = now2 + mx + "," + my, moved = spot !== was; was = spot;
      if (still && now2 === key && !moved) return; key = now2;
      const proj = unroll(k).scale(R).translate([w * (slim ? 0.5 : 0.5 + 0.13 * mix) + cx, h * (slim ? 0.67 : 0.53) + cy + (1 - k) * (R / zoom) * 0.12]).rotate([-lon, -lat]).precision(0.7); projNow = proj;
      const path = geoPath(proj, g);
      if (moved) {
        const next = mx < 0 ? null : look(proj);
        if (next?.n !== hit?.n) { hit = next; setOver(next); c.style.cursor = next?.c ? "pointer" : ""; }
        if (hit && tip.current) tip.current.style.transform = `translate(${clamp(mx, 110, w - 110)}px,${c.offsetTop + my - 22}px) translate(-50%,-100%)`;
      }
      const fill = (o: any, f: string) => { g.beginPath(); path(o); g.fillStyle = f; g.fill(); g.strokeStyle = "#07172a"; g.lineWidth = 0.7; g.stroke(); };
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      if (k > 0.02) { g.globalAlpha = clamp(k * 1.6); const x0 = w * (slim ? 0.5 : 0.5 + 0.13 * mix) + cx, y0 = h * (slim ? 0.67 : 0.53) + cy;
        if (k > 0.5) { const halo = g.createRadialGradient(x0, y0, R * 0.92, x0, y0, R * 1.32); halo.addColorStop(0, "#4aa8ee40"); halo.addColorStop(1, "#4aa8ee00"); g.globalAlpha = clamp((k - 0.5) * 2); g.fillStyle = halo; g.fillRect(0, 0, w, h); g.globalAlpha = clamp(k * 1.6); }
        const sea = g.createRadialGradient(x0 - R * 0.4, y0 - R * 0.5, R * 0.1, x0, y0, R * 1.5); sea.addColorStop(0, "#0e4070"); sea.addColorStop(1, "#050e1b"); g.beginPath(); path({ type: "Sphere" } as any); g.fillStyle = sea; g.fill(); g.globalAlpha = 1; }
      g.beginPath(); path(GRID); g.strokeStyle = "#6bbcff1c"; g.lineWidth = 0.7; g.stroke();
      g.globalAlpha = s ? 0.3 : 1; fill(GY, "#2a80c8"); fill(GN, "#24374d"); fill(GR, "#15263a"); g.globalAlpha = 1;
      if (!s) { g.lineCap = "round"; ROUTES.forEach((r, i) => {
        const head = still ? 48 : ((now / 3600 + i * 0.37) % 1.35) * 48; let prev: number[] | null = null;
        for (let j = 0; j <= 48; j++) {
          const q = r[j], cosd = Math.sin((q[1] * Math.PI) / 180) * Math.sin((lat * Math.PI) / 180) + Math.cos((q[1] * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.cos(((q[0] - lon) * Math.PI) / 180);
          const a = k > 0.35 && cosd < 0.04 ? null : proj(q); if (!a) { prev = null; continue; }
          const pt = [a[0], a[1] - Math.sin((j / 48) * Math.PI) * R * 0.09];
          if (prev && Math.abs(pt[0] - prev[0]) < R) { const d2 = head - j, hot = d2 >= 0 && d2 < 13 ? 1 - d2 / 13 : 0; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(pt[0], pt[1]); g.strokeStyle = hot ? `rgba(255,255,255,${0.25 + hot * 0.75})` : "rgba(190,226,255,.24)"; g.lineWidth = hot ? 1.2 + hot * 1.6 : 1; g.stroke(); }
          if (j === 0 || j === 48) { g.beginPath(); g.arc(a[0], a[1], 5.5, 0, 7); g.fillStyle = "#ffc98540"; g.fill(); g.beginPath(); g.arc(a[0], a[1], 2.2, 0, 7); g.fillStyle = "#ffe3bd"; g.fill(); }
          prev = pt;
        }
      }); }
      if (hit?.f) fill(hit.f, hit.c ? (hit.c.x ? "#5f7590" : "#8fcbff") : "#3b4d63");
      if (s) {
        const f = SHAPES.find((f: any) => own(f) === s), col = s.x ? "#7f95b0" : "#4aa8ee"; if (f) fill(f, col);
        const far = ((near(0, s.p[0] - lon) * Math.PI) / 180) * k;
        if (Math.cos(far) * Math.cos(((s.p[1] - lat) * Math.PI) / 180 * k) > 0) {
          const [x, y] = proj(s.p)!, t = still ? 0.4 : (now / 1800) % 1;
          g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = col; g.fill();
          g.beginPath(); g.arc(x, y, 7 + t * 26, 0, 7); g.globalAlpha = 1 - t; g.strokeStyle = col; g.lineWidth = 1.5; g.stroke(); g.globalAlpha = 1;
        }
      }
    };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const io = new IntersectionObserver(([x]) => { on = x.isIntersecting; if (on && !id) { last = performance.now(); id = requestAnimationFrame(frame); } }); io.observe(c);
    return () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); c.removeEventListener("click", click); on = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); };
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
