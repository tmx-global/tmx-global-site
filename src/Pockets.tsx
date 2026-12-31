// Accounts: four pockets whose width follows what is in them. Converting moves money, and the walls between them move with it. Balances are examples.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { calm } from "./kit";
import { Title, usd } from "./parts";
import { SlidingNumber } from "./ui/sliding-number";
const P = [["US dollars", "$", "Receive wires, send, and load your card"], ["Euros", "€", "Receive European bank transfers"], ["USDT", "₮", "Hold it, or convert it to dollars"], ["USDC", "C", "Hold it, or convert it to dollars"]], START = [4250000, 1840000, 1200000, 650000], STEP = 100000;
export default function Pockets() {
  const [v, setV] = useState(START), [on, setOn] = useState(0), [fly, setFly] = useState<{ id: number; from: number } | null>(null), row = useRef<HTMLDivElement>(null), n = useRef(0), sum = v.reduce((a, b) => a + b, 0);
  useEffect(() => { if (!fly) return; const t = setTimeout(() => setFly(null), 1000); return () => clearTimeout(t); }, [fly]);
  const convert = (i: number) => { if (v[i] < STEP) return; if (!calm) setFly({ id: ++n.current, from: i }); setV((q) => q.map((x, j) => (j === i ? x - STEP : j === 0 ? x + STEP : x))); };
  const mid = (i: number) => { const e = row.current?.children[i] as HTMLElement | undefined; return e ? [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2] : [0, 0]; };
  return <section className="pok band rel" data-light="30,56,.9" id="pockets"><div className="w"><div className="fh"><Title>Every currency has its own pocket</Title><p className="lead">Convert from one and watch the other fill.</p></div></div>
    <div className="pkrow" ref={row}>{P.map(([a, g, t], i) => { const text = i === 0 ? usd(v[i]) : (i === 1 ? "€" : "") + usd(v[i]).slice(1); return <div key={a} className="pk1 lit" data-on={i === on || undefined} style={{ flexGrow: (v[i] / sum) * 6 + (i === on ? 5 : 0.7) }} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}>
      <i aria-hidden="true">{g}</i><button className="pkh" aria-expanded={i === on} onClick={() => setOn(i)}>{a}</button><div className="pkb" inert={i !== on}><b className="num" role="img" aria-label={text}>{[...text].map((c, q) => (/\d/.test(c) ? <SlidingNumber key={text.length - q} value={+c} /> : <span key={text.length - q}>{c}</span>))}</b><p>{t}</p>{i > 1 && <button className="btn white" disabled={v[i] < STEP} onClick={() => convert(i)}>Convert 1,000 to dollars</button>}{i === 0 && v[0] !== START[0] && <button className="txt" onClick={() => setV(START)}>Start again</button>}</div></div>; })}
      <AnimatePresence>{fly && <motion.span key={fly.id} className="coin" initial={{ left: mid(fly.from)[0], top: mid(fly.from)[1], scale: 0.4, opacity: 0 }} animate={{ left: mid(0)[0], top: [mid(fly.from)[1], Math.min(mid(0)[1], mid(fly.from)[1]) - 110, mid(0)[1]], scale: [0.4, 1.15, 0.5], opacity: [0, 1, 1, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.95, ease: [0.5, 0, 0.2, 1] }}>1,000</motion.span>}</AnimatePresence></div>
    <div className="w"><p className="note">Example balances, converted at $1.00 and before fees.</p></div></section>;
}
