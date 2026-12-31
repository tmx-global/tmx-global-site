// The opening picture: one payment at a time leaves a city and lands in a TMX account in another. The payments are examples and say so.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
type City = [string, number, number];
// Positions on the photograph, in its own 1600 by 900 space.
const NY: City = ["New York", 398, 724], LON: City = ["London", 1284, 616], MAD: City = ["Madrid", 1328, 722], PAR: City = ["Paris", 1336, 640], CHI: City = ["Chicago", 230, 709];
const PAY: { from: City; to: City; out: string; back: string; amt: string; lift: number }[] = [
  { from: NY, to: LON, out: "SWIFT wire sent", back: "In your TMX account", amt: "$25,000.00", lift: 330 },
  { from: MAD, to: NY, out: "Member transfer sent", back: "In your TMX account", amt: "$1,200.00", lift: 250 },
  { from: CHI, to: PAR, out: "Loaded to your card", back: "Card payment", amt: "$1,240.00", lift: 400 },
];
const arc = (a: City, b: City, h: number) => `M${a[1]} ${a[2]}Q${(a[1] + b[1]) / 2} ${Math.min(a[2], b[2]) - h} ${b[1]} ${b[2]}`;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), clamp = (x: number) => Math.min(1, Math.max(0, x));
const LEG = 6.4;
function Tag({ c, k, a, b, right, id }: { c: City; k: number; a: string; b: string; right: boolean; id: string }) {
  const w = 268 * k, h = 84 * k, raw = right ? c[1] + 26 - w : c[1] - 26, x = k > 1 ? Math.min(1350 - w, Math.max(346, raw)) : raw, y = c[2] + 24;
  return <g id={id} opacity="0"><rect x={x} y={y} width={w} height={h} rx={12 * k} /><text className="t1" x={x + 18 * k} y={y + 34 * k} fontSize={21 * k}>{c[0]}</text><text className="t3" x={x + w - 18 * k} y={y + 34 * k} fontSize={20 * k} textAnchor="end">{b}</text><text className="t2" x={x + 18 * k} y={y + 63 * k} fontSize={18 * k}>{a}</text></g>;
}
export default function Routes() {
  const ref = useRef<SVGSVGElement>(null), still = useReducedMotion(), [i, setI] = useState(0), [k, setK] = useState(1), p = PAY[i], d = arc(p.from, p.to, p.lift), flip = p.from[1] > p.to[1];
  useEffect(() => { const m = matchMedia("(max-width:820px)"), f = () => setK(m.matches ? 1.62 : 1); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  useEffect(() => {
    const s = ref.current!, q = <E extends Element>(x: string) => s.querySelector<E>(x)!, line = q<SVGPathElement>("#line"), glow = q<SVGPathElement>("#glow"), head = q<SVGGElement>("#head"), a = q<SVGGElement>("#a"), b = q<SVGGElement>("#b"), ping = q<SVGCircleElement>("#ping"), all = q<SVGGElement>("#all"), L = line.getTotalLength();
    const draw = (t: number) => {
      const go = ease(clamp((t - 0.7) / 2.1)), pt = line.getPointAtLength(L * go), land = clamp((t - 2.75) / 1.1), out = 1 - clamp((t - 5.8) / 0.55), tail = Math.max(0, L * go - 330);
      line.style.strokeDasharray = `${L * go} ${L}`; glow.style.strokeDasharray = `0 ${tail} ${L * go - tail} ${L}`; glow.style.opacity = `${1 - land}`;
      head.setAttribute("transform", `translate(${pt.x} ${pt.y})`); head.style.opacity = `${clamp((t - 0.6) / 0.2) * (1 - clamp((t - 2.9) / 0.4))}`;
      a.style.opacity = `${clamp((t - 0.1) / 0.45)}`; b.style.opacity = `${clamp((t - 2.7) / 0.4)}`; b.style.transform = `translateY(${(1 - ease(clamp((t - 2.7) / 0.6))) * 16}px)`;
      ping.setAttribute("r", `${6 + land * 58}`); ping.style.opacity = `${land > 0 ? 1 - land : 0}`; all.style.opacity = `${out}`;
    };
    if (still) { draw(4.5); return; }
    let id = 0, t0 = 0, spent = 0, seen = true; draw(0);
    const tick = (n: number) => { id = 0; if (!seen) return; if (t0) spent += Math.min(0.1, (n - t0) / 1000); t0 = n; if (spent >= LEG) return setI((v) => (v + 1) % PAY.length); draw(spent); id = requestAnimationFrame(tick); };
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; t0 = 0; if (seen && !id) id = requestAnimationFrame(tick); }); io.observe(s);
    return () => { seen = false; cancelAnimationFrame(id); io.disconnect(); };
  }, [i, still, k]);
  return <div className="routes" role="img" aria-label="Example payments crossing the Atlantic at night: a wire from New York to London, a transfer from Madrid to New York and a card payment in Paris"><img src="/earth.webp" alt="" />
    <svg ref={ref} viewBox="0 0 1600 900" aria-hidden="true"><defs><radialGradient id="hot"><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#bfe4ff" stopOpacity=".9" /><stop offset="1" stopColor="#4aa8ee" stopOpacity="0" /></radialGradient></defs>
      <g id="all"><path id="line" d={d} /><path id="glow" d={d} /><circle className="dot1" cx={p.from[1]} cy={p.from[2]} r="5" /><circle id="ping" cx={p.to[1]} cy={p.to[2]} r="6" opacity="0" /><g id="head" opacity="0"><circle r="26" fill="url(#hot)" /><circle r="4.500" fill="#fff" /></g>
        <Tag id="a" c={p.from} k={k} a={p.out} b={p.amt} right={flip} /><Tag id="b" c={p.to} k={k} a={p.back} b={p.amt} right={!flip} /></g></svg></div>;
}
