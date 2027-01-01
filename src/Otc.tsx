// The OTC desk page. Fees come from the published fee schedule.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useScroll } from "./scroll";
import { Magnetic } from "./ui/magnetic";
import { SlidingNumber } from "./ui/sliding-number";
import Currencies from "./Currencies";
import Flow from "./Flow";
import { Film } from "./Film";
import { phone } from "./kit";
import { Near, Title } from "./parts";

const MAIL = "mailto:info@tmxglobal.io?subject=OTC%20desk";
const Go = ({ to, children }: { to: string; children: string }) => <Magnetic intensity={0.25} range={120}><a className="btn" href={to}>{children}</a></Magnetic>;

const BEATS = [
  ["You wire your funds in", "Send dollars to the desk by bank wire."],
  ["You agree one price for the whole trade", "The desk quotes the full amount, and you approve it directly."],
  ["The trade settles between you and TMX", "No broker sits in the middle, and your order never appears in a public order book."],
];
function Beat({ p, i, still }: { p: MotionValue<number>; i: number; still: boolean | null }) {
  const a = [0.17, 0.44, 0.74][i], b = [0.4, 0.7, 1.2][i], on = (v: number) => Math.min(1, Math.max(0, Math.min((v - a) / 0.05, (b - v) / 0.04)));
  const opacity = useTransform(p, (v) => (still ? 1 : on(v))), y = useTransform(p, (v) => (still ? 0 : (1 - on(v)) * (v < (a + b) / 2 ? 34 : -34)));
  return <motion.div className="beat" style={{ opacity, y }}><h2>{BEATS[i][0]}</h2><p className="lead">{BEATS[i][1]}</p></motion.div>;
}
function Hero() {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const out = useTransform(p, (v) => (still ? 1 : 1 - Math.min(1, Math.max(0, (v - 0.08) / 0.07)))), up = useTransform(out, (v) => (1 - v) * -40), vis = useTransform(out, (v) => (v < 0.05 ? "hidden" : "visible"));
  return <section className="dark deal rel" data-light="50,70,.95" ref={ref}><div className="hold">
    <Near className="fill"><Flow lift={phone ? 0.08 : -0.19} at={() => Math.min(1, Math.max(0, (p.get() - 0.1) / 0.72))} /></Near>
    <motion.div className="first" style={{ opacity: out, y: up, visibility: vis }}><h1>Large trades, made directly with the desk</h1>
      <p className="lead">The TMX OTC desk moves size between currency and digital assets, privately and one to one. It comes with your TMX Global membership.</p><div className="act"><Go to="/#open">Open an account</Go><a className="txt" href="#how">See how it works</a></div></motion.div>
    <div className="beats">{BEATS.map((_, i) => <Beat key={i} p={p} i={i} still={still} />)}</div>
  </div></section>;
}

const LEVELS = [30, 34, 28, 40, 36, 46, 42, 52, 48, 58, 54, 64], TOTAL = LEVELS.reduce((a, b) => a + b);
function Book() {
  const [v, setV] = useState(45);
  let left = (v / 100) * TOTAL; const used = LEVELS.map((n) => { const x = Math.max(0, Math.min(n, left)); left -= x; return x; }), hit = used.filter((x) => x > 0.01).length;
  return <section className="band why" data-light="74,56,.8" id="why"><div className="w"><div className="fh"><Title>A big order moves the market against itself</Title>
    <p className="lead">On a public exchange, a large order uses up the best price and climbs to worse ones, in full view. The desk quotes you one price for the whole trade.</p></div>
    <label className="size" htmlFor="size"><span>Trade size</span><input id="size" type="range" min="3" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-valuetext={`Fills at ${hit} prices on an exchange, 1 at the desk`} /><span>Drag to change it</span></label>
    <div className="book"><div className="pub"><h3>Public exchange</h3><strong className="count" aria-hidden="true"><SlidingNumber value={hit} /><small>{hit === 1 ? "price" : "prices"}</small></strong>
      <svg viewBox="0 0 640 320" preserveAspectRatio="none" role="img" aria-label={`The order fills at ${hit} different prices`}><defs><linearGradient id="eat"><stop offset="0" stopColor="#8ea3ba" /><stop offset="1" stopColor="#5d7188" /></linearGradient><linearGradient id="one"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#8fcbff" /></linearGradient></defs>{LEVELS.map((n, i) => { const y = 300 - i * 25, k = 9.4; return <g key={i}><rect x="0" y={y} width={n * k} height="19" rx="3" fill="#ffffff17" /><rect x="0" y={y} width={used[i] * k} height="19" rx="3" fill="url(#eat)" opacity={0.55 + (i / 12) * 0.45} /></g>; })}</svg>
      <p><b>{hit === 1 ? "1 price" : `${hit} different prices`}</b>{hit > 1 && ", each worse than the last"}</p></div>
      <div className="desk"><h3>TMX OTC desk</h3><strong className="count" aria-hidden="true">1<small>price</small></strong>
        <svg viewBox="0 0 640 320" preserveAspectRatio="none" role="img" aria-label="The whole order fills at one price"><rect x="0" y="0" width="640" height="319" rx="8" fill="#ffffff1c" /><rect x="0" y="0" width={6.4 * v} height="319" rx="8" fill="url(#one)" /></svg>
        <p><b>1 price</b>, agreed before you trade</p></div></div>
    <p className="note">Illustration only. It does not show live prices or a quote.</p></div></section>;
}

// The whole flow. The desk is part of the membership, so there is no separate onboarding.
const FLOW: [string, string, string[]][] = [
  ["Verify once", "You verify your identity when you open your TMX account. The desk comes with it.", ["Included with every membership", "No separate desk onboarding"]],
  ["Wire your funds", "Send the amount you want to trade by bank wire.", ["Trades start at $5,000", "$100,000 or more per trade preferred"]],
  ["Agree one price", "The desk quotes the whole trade, and you approve it.", ["One price for the full amount", "Your order stays out of public order books"]],
  ["It's traded", "The desk makes the trade and settles it directly with you.", ["Between currency and digital assets", "No broker in the middle"]],
];
const FILMS = ["scan", "vault", "key", "link"];
/** Scroll drives a pinned scene: it reports which of `n` parts is on, and can jump to one. */
function useParts(n: number) {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }), [on, setOn] = useState(0);
  useEffect(() => p.on("change", (v) => { if (!still) setOn(Math.min(n - 1, Math.floor(v * n))); }), [p, n, still]);
  const jump = (i: number) => { if (still) return setOn(i); const e = ref.current!; scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * ((i + 0.5) / n), behavior: "smooth" }); };
  return { ref, p, on, jump, still };
}
function How() {
  const { ref, p, on, jump, still } = useParts(4), [h, d, l] = FLOW[on];
  return <section className="checks rel" id="how" data-light="72,50,.55|50,30,.5" ref={ref}><div className="hold"><div className="reels" aria-hidden="true">{FILMS.map((f, i) => <div key={f} data-on={i === on || undefined}><Film name={f} on={i === on} loop={f === "scan"} /></div>)}</div>
    <div className="w"><h2>How a trade works</h2>
      <AnimatePresence mode="wait" initial={false}><motion.div key={on} className="ck" initial={{ opacity: 0, y: still ? 0 : 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: still ? 0 : -18 }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}><h3>{h}</h3><p className="lead">{d}</p><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></motion.div></AnimatePresence>
      <div className="cks" role="group" aria-label="Choose a step">{FLOW.map(([a], i) => <button key={a} aria-pressed={i === on} onClick={() => jump(i)}><Bar p={p} i={i} n={4} full={!!still && i <= on} /><span>{a}</span></button>)}</div></div></div></section>;
}
function Bar({ p, i, n, full }: { p: MotionValue<number>; i: number; n: number; full: boolean }) { const x = useTransform(p, (v) => (full ? 1 : Math.min(1, Math.max(0, v * n - i)))); return <i><motion.b style={{ scaleX: x }} /></i>; }

const YES = ["Institutional investors", "Corporate treasury departments", "Family offices", "Digital asset funds", "High net worth individuals"];
const NO = ["Chains of brokers", "Intermediaries trading for someone they cannot introduce", "Anyone who cannot verify their identity"];
// [name, published rate, fixed cents, basis points]
const RATES: [string, string, number, number][] = [["Black", "$35 + 2.50%", 3500, 250], ["Gold", "$40 + 2.50%", 4000, 250], ["Signature", "$50 + 2.60%", 5000, 260], ["Core", "$60 + 2.65%", 6000, 265]];
const usd = (cents: number) => `$${Math.floor(cents / 100).toLocaleString("en-US")}.${String(cents % 100).padStart(2, "0")}`;
function Rates() {
  const [k, setK] = useState(20), cents = k * 5000 * 100;
  return <><label className="size big" htmlFor="trade"><span>Trade size</span><input id="trade" type="range" min="1" max="100" value={k} onChange={(e) => setK(+e.target.value)} aria-valuetext={usd(cents)} /><output htmlFor="trade">${(k * 5000).toLocaleString("en-US")}</output></label>
    <dl className="rates">{RATES.map(([a, b, f, r]) => <div key={a} className={`rate r-${a}`}><dt>{a}</dt><dd><strong>{usd(f + Math.round((cents * r) / 10000))}</strong><span>{b}</span></dd></div>)}</dl></>;
}

export default function Otc() {
  return <><main id="top"><Hero />
    <Book /><How /><Currencies />
    <section className="fit band rel" data-light="50,56,.6"><div className="w"><Title>Who the desk is for</Title>
      <div className="sides"><div><h3>We work with</h3><ul>{YES.map((x) => <li key={x}>{x}</li>)}</ul></div><div className="not"><h3>We turn away</h3><ul>{NO.map((x) => <li key={x}>{x}</li>)}</ul></div></div></div></section>
    <section className="band price" data-light="60,64,.6"><div className="w"><div className="fh"><Title>What it costs</Title><p className="lead">These are the published desk rates for each membership. Pricing on large volume is negotiated with the desk.</p></div>
      <Rates />
      <p className="mins"><span><b>$5,000</b> minimum opening trade</span><span><b>$100,000</b> or more per trade preferred</span></p></div></section>
    <section className="talkto band rel" data-light="74,56,1|50,72,1"><Near className="fill"><div className="closing"><Flow /></div></Near><div className="w talk"><Title>Talk to the desk</Title><p className="lead">Tell us what you want to trade and roughly how much.</p><Go to={MAIL}>Email the desk</Go></div></section></main></>;
}
