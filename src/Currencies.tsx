// The currencies at the desk: the main ones in view, the rest behind a button.
// Logos are from Web3 Icons (MIT). Anything without a confirmed logo shows its ticker instead.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { calm, clamp, useFrame, usePointer } from "./kit";
import { Title } from "./parts";
const LOGO = new Set("aave ada algo ape apt arb atom avax bat bch bnb btc cc celo comp crv dai doge dot egld eth eurc fil gala grt hbar hype inj knc ldo link ltc mana matic mon near op paxg pepe pyth pyusd sand sei shib sol sui tia trx uni usdc usdt wbtc xlm xpl xrp xtz zrx".split(" "));
const SIGN: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "C$", MXN: "MX$" };
const MAIN: [string, string, string][] = [["USD", "US dollar", "#4fae7b"], ["EUR", "Euro", "#4a7dff"], ["USDT", "Tether", "#1fb5a4"], ["USDC", "USD Coin", "#3f86ea"], ["BTC", "Bitcoin", "#f7931a"], ["ETH", "Ethereum", "#8c9cf5"], ["SOL", "Solana", "#4be0b4"], ["XRP", "Ripple", "#b9c6d4"]];
const read = (s: string) => s.split("|").map((x) => { const [a, ...b] = x.split(" "); return [a, b.join(" ")] as [string, string]; });
const GROUPS: [string, [string, string][]][] = [
  ["Currencies", read("USD US dollar|EUR Euro")],
  ["Wire withdrawals only", read("GBP British pound|CAD Canadian dollar|MXN Mexican peso")],
  ["Stablecoins", read("USDT Tether|USDC USD Coin|PYUSD PayPal USD|RLUSD Ripple USD|USDG Global Dollar|USDP Pax Dollar|USD1|DAI Dai|EURC Euro Coin|USDCx|OUSD")],
  ["Crypto", read("BTC Bitcoin|ETH Ethereum|SOL Solana|XRP Ripple|BNB BNB Chain|ADA Cardano|DOGE Dogecoin|LTC Litecoin|BCH Bitcoin Cash|AVAX Avalanche|LINK Chainlink|DOT Polkadot|TRX TRON|XLM Stellar|SUI Sui|HBAR Hedera|HYPE Hyperliquid|NEAR NEAR Protocol|AAVE Aave|ALGO Algorand|APE ApeCoin|APT Aptos|ARB Arbitrum|ATOM Cosmos|BAT Basic Attention|BONK Bonk|CC Canton|CELO Celo|COMP Compound|CRV Curve|EGLD MultiversX|ENA Ethena|FIL Filecoin|GALA Gala|GRAM|GRT The Graph|INJ Injective|JTO Jito|KNC Kyber Network|LDC|LDO Lido|MANA Decentraland|MATIC Polygon|MON Monad|MORPHO Morpho|ONDO Ondo|OP Optimism|PAXG PAX Gold|PENGU Pudgy Penguins|PEPE Pepe|PNUT Peanut|PUMP Pump.fun|PYTH Pyth Network|SAND The Sandbox|SEI Sei|SHIB Shiba Inu|TIA Celestia|TRUMP Official Trump|UNI Uniswap|W Wormhole|WBTC Wrapped Bitcoin|WIF dogwifhat|WLFI World Liberty|XPL Plasma|XTZ Tezos|ZRX 0x")],
];
const ALL = GROUPS.reduce((n, g) => n + g[1].length, 0);
function Mark({ t }: { t: string }) {
  const k = t.toLowerCase(); if (LOGO.has(k)) return <span className="mk"><img src={`/coins/${k}.svg`} alt="" width="48" height="48" loading="lazy" decoding="async" /></span>;
  return <span className={SIGN[t] ? "mk sign" : "mk tick"} data-n={Math.min(6, (SIGN[t] ?? t).length)}><b>{SIGN[t] ?? t}</b></span>;
}
/** The main currencies hang in the air: they drift, lean toward the pointer and light the room in their own colour. */
function Row() {
  const ref = useRef<HTMLUListElement>(null), p = usePointer(ref), lean = useRef(MAIN.map(() => 0)), [seen, setSeen] = useState(calm);
  useEffect(() => { const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  useFrame(ref, (t) => {
    if (calm) return; const box = ref.current!, r = box.getBoundingClientRect();
    [...box.children].forEach((x, i) => { const e = x as HTMLElement, cx = (e.offsetLeft + e.offsetWidth / 2) / r.width, cy = (e.offsetTop + e.offsetHeight * 0.4) / r.height, dx = (p.current.x - cx) * (r.width / e.offsetWidth), dy = (p.current.y - cy) * (r.height / e.offsetHeight), near = p.current.on ? clamp(1 - Math.hypot(dx, dy * 0.6) / 1.5) : 0;
      lean.current[i] += (near - lean.current[i]) * 0.1; const k = lean.current[i]; e.style.setProperty("--k", k.toFixed(3)); e.style.setProperty("--y", `${(Math.sin(t * 0.8 + i * 1.3) * 6 - k * 12).toFixed(2)}px`); e.style.setProperty("--rx", `${(clamp(dy, -1, 1) * -k * 16).toFixed(2)}deg`); e.style.setProperty("--ry", `${(clamp(dx, -1, 1) * k * 20).toFixed(2)}deg`); });
  });
  return <ul className="cur8" ref={ref} data-seen={seen || undefined}>{MAIN.map(([t, n, c], i) => <li key={t} style={{ "--c": c, "--i": i } as React.CSSProperties}><Mark t={t} /><strong>{t}</strong><span>{n}</span></li>)}</ul>;
}
export default function Currencies() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), find = q.trim().toLowerCase();
  const shown = GROUPS.map(([g, l]) => [g, l.filter(([t, n]) => !find || t.toLowerCase().includes(find) || n.toLowerCase().includes(find))] as const).filter(([, l]) => l.length); let at = 0;
  return <section className="cur band rel" id="currencies" data-light="50,46,.7"><div className="w"><Title>Dollars, euros and the digital assets you know</Title><Row />
    <button className="curb" aria-expanded={open} aria-controls="curall" onClick={() => { setOpen(!open); setQ(""); }}><span>{open ? "Show fewer" : `See all ${ALL} currencies`}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg></button>
    <AnimatePresence initial={false}>{open && <motion.div id="curall" className="cura" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: calm ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}>
      <label className="curf"><span>Find a currency</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or ticker" autoComplete="off" /></label>
      {shown.map(([g, l]) => <div className="curg" key={g}><h3>{g}</h3><ul>{l.map(([t, n]) => <li key={t} style={{ "--i": Math.min(at++, 40) } as React.CSSProperties}><Mark t={t} /><span><b>{t}</b>{n && <small>{n}</small>}</span></li>)}</ul></div>)}
      <p className="curn" role="status">{!shown.length && "No match. Ask the desk about it."}</p>
    </motion.div>}</AnimatePresence>
    <p className="note">What you can use depends on where you live. The full list is to be confirmed.</p></div></section>;
}
