// The currencies at the desk: the main ones in view, the rest behind a button.
// Logos are from Web3 Icons (MIT). Anything without a confirmed logo shows its ticker instead.
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { calm, clamp, useFrame, usePointer } from "./kit";
import { Title } from "./parts";
const LOGO = new Set("aave ada algo ape apt arb atom avax bat bch bnb btc cc celo comp crv dai dot egld eth eurc fil gala grt hbar hype inj knc ldo link ltc mana matic mon near op paxg pyth pyusd sand sei sol sui tia trx uni usdc usdt wbtc xlm xpl xrp xtz zrx".split(" "));
const SIGN: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "C$", MXN: "MX$" };
const MAIN: [string, string, string][] = [["USD", "US dollar", "#4fae7b"], ["EUR", "Euro", "#4a7dff"], ["USDT", "Tether", "#1fb5a4"], ["USDC", "USD Coin", "#3f86ea"], ["BTC", "Bitcoin", "#f7931a"], ["ETH", "Ethereum", "#8c9cf5"], ["SOL", "Solana", "#4be0b4"], ["XRP", "Ripple", "#b9c6d4"]];
const read = (s: string) => s.split("|").map((x) => { const [a, ...b] = x.split(" "); return [a, b.join(" ")] as [string, string]; });
const GROUPS: [string, [string, string][]][] = [
  ["Currencies", read("USD US dollar|EUR Euro")],
  ["Wire withdrawals only", read("GBP British pound|CAD Canadian dollar|MXN Mexican peso")],
  ["Stablecoins", read("USDT Tether|USDC USD Coin|PYUSD PayPal USD|RLUSD Ripple USD|USDG Global Dollar|USDP Pax Dollar|USD1|DAI Dai|EURC Euro Coin|USDCx|OUSD")],
  ["Crypto", read("BTC Bitcoin|ETH Ethereum|SOL Solana|XRP Ripple|BNB BNB Chain|ADA Cardano|LTC Litecoin|BCH Bitcoin Cash|AVAX Avalanche|LINK Chainlink|DOT Polkadot|TRX TRON|XLM Stellar|SUI Sui|HBAR Hedera|HYPE Hyperliquid|NEAR NEAR Protocol|AAVE Aave|ALGO Algorand|APE ApeCoin|APT Aptos|ARB Arbitrum|ATOM Cosmos|BAT Basic Attention|CC Canton|CELO Celo|COMP Compound|CRV Curve|EGLD MultiversX|ENA Ethena|FIL Filecoin|GALA Gala|GRAM|GRT The Graph|INJ Injective|JTO Jito|KNC Kyber Network|LDC|LDO Lido|MANA Decentraland|MATIC Polygon|MON Monad|MORPHO Morpho|ONDO Ondo|OP Optimism|PAXG PAX Gold|PUMP Pump.fun|PYTH Pyth Network|SAND The Sandbox|SEI Sei|TIA Celestia|UNI Uniswap|W Wormhole|WBTC Wrapped Bitcoin|WLFI World Liberty|XPL Plasma|XTZ Tezos|ZRX 0x")],
];
const ALL = GROUPS.reduce((n, g) => n + g[1].length, 0);
function Mark({ t }: { t: string }) {
  const k = t.toLowerCase(); if (LOGO.has(k)) return <span className="mk"><img src={`/coins/${k}.svg`} alt="" width="48" height="48" loading="lazy" decoding="async" /></span>;
  return <span className={SIGN[t] ? "mk sign" : "mk tick"} data-n={Math.min(6, (SIGN[t] ?? t).length)}><b>{SIGN[t] ?? t}</b></span>;
}
/** One currency at a time stands at the front of a slow arc, large and lit in its own colour. Any other can be called forward. */
const HOLD = 2.6, COUNT = MAIN.length, wrap = (v: number) => ((((v + COUNT / 2) % COUNT) + COUNT) % COUNT) - COUNT / 2;
function Stage() {
  const ref = useRef<HTMLDivElement>(null), p = usePointer(ref), goal = useRef(0), at = useRef(calm ? 0 : -1.6), wait = useRef(0), busy = useRef(false), [on, setOn] = useState(0), tilt = useRef([0, 0]);
  const go = (i: number) => { goal.current += wrap(i - goal.current); wait.current = -3; setOn(i); };
  useFrame(ref, (t, d) => {
    const box = ref.current!, w = box.clientWidth, small = w < 700;
    if (!calm && !busy.current && (wait.current += d) > HOLD) { wait.current = 0; goal.current += 1; setOn(((goal.current % COUNT) + COUNT) % COUNT); }
    at.current = calm ? goal.current : at.current + (goal.current - at.current) * (1 - Math.exp(-d * 4.2));
    const q = p.current, k = q.on && !calm ? 1 : 0; tilt.current[0] += ((q.x - 0.5) * k - tilt.current[0]) * 0.07; tilt.current[1] += ((q.y - 0.5) * k - tilt.current[1]) * 0.07;
    box.querySelectorAll<HTMLElement>(".cst").forEach((e, i) => {
      const o = wrap(i - at.current), a = o * (small ? 0.5 : 0.4), front = Math.exp(-o * o * 1.5), depth = Math.cos(a), x = Math.sin(a) * w * (small ? 0.5 : 0.47), y = (depth - 1) * (small ? 70 : 120) + (calm ? 0 : Math.sin(t * 0.9 + i * 1.7) * 5), z = 0.3 + 0.12 * depth + 0.58 * front;
      e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotateY(${(-a * 34 + tilt.current[0] * 26 * front).toFixed(1)}deg) rotateX(${(-tilt.current[1] * 22 * front).toFixed(1)}deg) scale(${z.toFixed(3)})`;
      e.style.opacity = clamp((3.7 - Math.abs(o)) * 1.4).toFixed(3); e.style.zIndex = String(Math.round(front * 50 + depth * 10)); e.style.setProperty("--f", front.toFixed(3));
    });
  });
  const [t, n, c] = MAIN[on];
  return <div className="cs" ref={ref} style={{ "--c": c } as React.CSSProperties} onFocusCapture={(e) => { busy.current = e.target.matches(":focus-visible"); }} onBlurCapture={() => { busy.current = false; }}>
    <div className="csa" role="group" aria-label="Main currencies">{MAIN.map(([a, b, x], i) => <button key={a} className="cst" style={{ "--c": x } as React.CSSProperties} aria-pressed={i === on} aria-label={b} onClick={() => go(i)}><Mark t={a} /></button>)}</div>
    <div className="csn" aria-hidden="true"><AnimatePresence mode="popLayout" initial={false}><motion.p key={t} initial={{ opacity: 0, y: calm ? 0 : 46, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: calm ? 0 : -40, filter: "blur(10px)" }} transition={{ duration: calm ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}><strong>{n}</strong><span>{t}</span></motion.p></AnimatePresence></div>
  </div>;
}
export default function Currencies() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), find = q.trim().toLowerCase();
  const shown = GROUPS.map(([g, l]) => [g, l.filter(([t, n]) => !find || t.toLowerCase().includes(find) || n.toLowerCase().includes(find))] as const).filter(([, l]) => l.length); let at = 0;
  return <section className="cur band rel" id="currencies" data-light="50,46,.7"><div className="w"><Title>Dollars, euros and the digital assets you know</Title><Stage />
    <button className="curb" aria-expanded={open} aria-controls="curall" onClick={() => { setOpen(!open); setQ(""); }}><span>{open ? "Show fewer" : `See all ${ALL} currencies`}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg></button>
    <AnimatePresence initial={false}>{open && <motion.div id="curall" className="cura" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: calm ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}>
      <label className="curf"><span>Find a currency</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or ticker" autoComplete="off" /></label>
      {shown.map(([g, l]) => <div className="curg" key={g}><h3>{g}</h3><ul>{l.map(([t, n]) => <li key={t} style={{ "--i": Math.min(at++, 40) } as React.CSSProperties}><Mark t={t} /><span><b>{t}</b>{n && <small>{n}</small>}</span></li>)}</ul></div>)}
      <p className="curn" role="status">{!shown.length && "No match. Ask the desk about it."}</p>
    </motion.div>}</AnimatePresence>
    <p className="note">What you can use depends on where you live. The full list is to be confirmed.</p></div></section>;
}
