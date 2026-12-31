// Cards: one card wearing all four finishes. Every card has the same limits, so the finish and the published fees are what change.
import { useState } from "react";
import { Money, Title } from "./parts";
import { TIERS } from "./data";
// Whole cents, from the published schedule, in the order Core, Signature, Gold, Black.
export const LOAD1K = [4000, 3000, 2900, 2800], ONCE = [7500, 25000, 50000, 100000], ATM100 = [225, 200, 175, 150], MONTH = [350, 350, 350, 325];
const SL = 9;
export default function Finishes() {
  const [k, setK] = useState(3), wide = 67, thin = 11; let x = 0;
  const cut = TIERS.map((_, i) => { const a = x; x += i === k ? wide : thin; return [a, x]; });
  const shape = ([a, b]: number[], i: number) => { const l = i ? a : -SL, r = i < 3 ? b : 100 + SL; return `polygon(${l + SL}% 0%,${r + SL}% 0%,${r - SL}% 100%,${l - SL}% 100%)`; };
  return <section className="fin band rel" data-light="50,46,1" id="finishes"><div className="w"><div className="fh"><Title>One card, four finishes</Title><p className="lead">Every card has the same limits. Your membership decides the finish and what you pay to use it.</p></div>
    <div className="fincard" onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(), q = ((e.clientX - r.left) / r.width) * 100, y = (e.clientY - r.top) / r.height, at = q - SL * (1 - 2 * y); const n = cut.findIndex(([, b]) => at < b); setK(n < 0 ? 3 : n); }}>
      {TIERS.map((t, i) => <div key={t} className={`fl1 f-${t}`} style={{ clipPath: shape(cut[i], i) }} aria-hidden="true"><b>TMX</b><i /><span>{TIERS[k]}</span><em /></div>)}<div className="glare" aria-hidden="true" /></div>
    <div className="seg4" role="group" aria-label="Choose a finish">{TIERS.map((t, i) => <button key={t} aria-pressed={i === k} onClick={() => setK(i)}><i className={`f-${t}`} />{t}</button>)}</div>
    <dl className="finfee" aria-live="polite">{([["To activate, once", ONCE], ["To load $1,000", LOAD1K], ["To take out $100", ATM100], ["Card fee each month", MONTH]] as const).map(([a, v]) => <div key={a}><dt>{a}</dt><dd><Money cents={v[k]} /></dd></div>)}</dl></div></section>;
}
