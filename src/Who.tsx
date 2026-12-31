import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Title } from "./parts";
const SETS: Record<string, { h: string; p: string; go: [string, string]; li: [string, string][] }> = {
  Personal: { h: "Get paid from abroad and spend it at home", p: "For people whose income, family or travel crosses borders.", go: ["Open an account", "/#open"], li: [["IBAN in your name", "Take international wires straight into your account"], ["Card in your phone", "Add it to Apple Pay or Google Pay"], ["Cash when you need it", "Up to $3,750 a day from ATMs"]] },
  Business: { h: "Pay suppliers and hold more than one currency", p: "For companies that buy, sell or earn in several countries.", go: ["Contact the team", "mailto:info@tmxglobal.io?subject=TMX%20for%20business"], li: [["Relationship manager", "Corporate clients get a named contact and priority support"], ["Currency and digital assets", "Held side by side under one login"], ["High card limits", "Up to $250,000 a day with Black"]] },
  Institution: { h: "Trade size without moving the market", p: "For treasuries, funds and family offices.", go: ["Explore the OTC desk", "/otc"], li: [["One quote for the whole trade", "Agreed with your representative before anything moves"], ["Private by design", "Your order never appears in a public order book"], ["Built for size", "$100,000 or more per trade preferred"]] },
};
export default function Who() {
  const [k, setK] = useState("Personal"), keys = Object.keys(SETS), s = SETS[k];
  return <section className="who band" data-light="78,58,.7" id="who"><div className="w"><div className="fh"><Title>Made for the way you use money</Title>
    <div className="seg" role="tablist" aria-label="Who the account is for" onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; const n = keys[(keys.indexOf(k) + d + 3) % 3]; setK(n); document.getElementById(`t-${n}`)?.focus(); }}>{keys.map((x) => <button key={x} id={`t-${x}`} role="tab" aria-selected={x === k} aria-controls="whop" tabIndex={x === k ? 0 : -1} onClick={() => setK(x)}>{x === k && <motion.i layoutId="seg" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}<span>{x}</span></button>)}</div></div>
    <div className={`whop w-${k}`} id="whop" role="tabpanel" aria-labelledby={`t-${k}`}><AnimatePresence mode="wait" initial={false}><motion.div key={k} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28 }}>
      <div><h3>{s.h}</h3><p>{s.p}</p><a className="btn white" href={s.go[1]}>{s.go[0]}</a></div><ul>{s.li.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></motion.div></AnimatePresence></div></div></section>;
}
