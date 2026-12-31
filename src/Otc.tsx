// The OTC desk page. Fees come from the published fee schedule.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useScroll } from "./scroll";
import { Magnetic } from "./ui/magnetic";
import { SlidingNumber } from "./ui/sliding-number";
import Flow from "./Flow";
import { Film, Photo } from "./Film";
import { Near, Rise, Title } from "./parts";

const MAIL = "mailto:info@tmxglobal.io?subject=OTC%20desk%20qualification%20call";
const Call = ({ children = "Request a call" }: { children?: string }) => <Magnetic intensity={0.25} range={120}><a className="btn" href={MAIL}>{children}</a></Magnetic>;

const BEATS = [
  ["You agree one quote with the desk", "Your representative quotes the whole trade, and you approve it directly."],
  ["Both sides are verified before anything moves", "Wire details and wallet addresses are documented, then tested with a small transaction."],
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
  return <section className="dark deal rel" ref={ref}><div className="hold">
    <div className="floor" aria-hidden="true" /><Near className="fill"><Flow lift={-0.19} at={() => Math.min(1, Math.max(0, (p.get() - 0.1) / 0.72))} /></Near>
    <motion.div className="first" style={{ opacity: out, y: up, visibility: vis }}><h1>Large trades, made directly with the desk</h1>
      <p className="lead">The TMX OTC desk moves size between currency and digital assets, privately and one to one.</p><div className="act"><Call /><a className="txt" href="#process">See how it works</a></div></motion.div>
    <div className="beats">{BEATS.map((_, i) => <Beat key={i} p={p} i={i} still={still} />)}</div>
  </div></section>;
}

const LEVELS = [30, 34, 28, 40, 36, 46, 42, 52, 48, 58, 54, 64], TOTAL = LEVELS.reduce((a, b) => a + b);
function Book() {
  const [v, setV] = useState(45);
  let left = (v / 100) * TOTAL; const used = LEVELS.map((n) => { const x = Math.max(0, Math.min(n, left)); left -= x; return x; }), hit = used.filter((x) => x > 0.01).length;
  return <section className="band why" id="why"><div className="mesh" aria-hidden="true" /><div className="w"><div className="fh"><Title>A big order moves the market against itself</Title>
    <p className="lead">On a public exchange, a large order uses up the best price and climbs to worse ones, in full view. The desk quotes you one price for the whole trade.</p></div>
    <label className="size" htmlFor="size"><span>Trade size</span><input id="size" type="range" min="3" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-valuetext={`Fills at ${hit} prices on an exchange, 1 at the desk`} /><span>Drag to change it</span></label>
    <div className="book"><div className="pub"><h3>Public exchange</h3><strong className="count" aria-hidden="true"><SlidingNumber value={hit} /><small>{hit === 1 ? "price" : "prices"}</small></strong>
      <svg viewBox="0 0 640 320" preserveAspectRatio="none" role="img" aria-label={`The order fills at ${hit} different prices`}><defs><linearGradient id="eat"><stop offset="0" stopColor="#ffb454" /><stop offset="1" stopColor="#ff5d6c" /></linearGradient><linearGradient id="one"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#bfe3ff" /></linearGradient></defs>{LEVELS.map((n, i) => { const y = 300 - i * 25, k = 9.4; return <g key={i}><rect x="0" y={y} width={n * k} height="19" rx="3" fill="#ffffff17" /><rect x="0" y={y} width={used[i] * k} height="19" rx="3" fill="url(#eat)" opacity={0.55 + (i / 12) * 0.45} /></g>; })}</svg>
      <p><b>{hit === 1 ? "1 price" : `${hit} different prices`}</b>{hit > 1 && ", each worse than the last"}</p></div>
      <div className="desk"><h3>TMX OTC desk</h3><strong className="count" aria-hidden="true">1<small>price</small></strong>
        <svg viewBox="0 0 640 320" preserveAspectRatio="none" role="img" aria-label="The whole order fills at one price"><rect x="0" y="0" width="640" height="319" rx="8" fill="#ffffff1c" /><rect x="0" y="0" width={6.4 * v} height="319" rx="8" fill="url(#one)" /></svg>
        <p><b>1 price</b>, agreed before you trade</p></div></div>
    <p className="note">Illustration only. It does not show live prices or a quote.</p></div></section>;
}

const PROOF: [string, string, string[]][] = [
  ["Proof of identity", "We confirm who you are before we discuss terms.", ["Government-issued photo ID", "Screening against sanctions and politically exposed person lists", "For companies, every signatory and every owner above 25%"]],
  ["Proof of funds", "We confirm the money exists, with a document from the institution that holds it.", ["An official bank statement or reference letter, no more than 30 days old", "Your name, the account number and a balance that covers the trade", "Sent by you or your bank, never through an intermediary"]],
  ["Proof of control", "We confirm you can move the money you want to trade.", ["For companies, a board resolution or equivalent", "For funds, the investment mandate or signatory list"]],
  ["Direct verification", "On larger trades, we may contact your bank ourselves.", ["We use the bank's publicly listed contact details", "We speak with you, the owner of the funds, on a call"]],
];
const FILMS = ["id", "vault", "key", "link"];
/** Scroll drives a pinned scene: it reports which of `n` parts is on, and can jump to one. */
function useParts(n: number) {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }), [on, setOn] = useState(0);
  useEffect(() => p.on("change", (v) => { if (!still) setOn(Math.min(n - 1, Math.floor(v * n))); }), [p, n, still]);
  const jump = (i: number) => { if (still) return setOn(i); const e = ref.current!; scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * ((i + 0.5) / n), behavior: "smooth" }); };
  return { ref, p, on, jump, still };
}
function Proof() {
  const { ref, p, on, jump, still } = useParts(4), [h, d, l] = PROOF[on];
  return <section className="checks rel" ref={ref}><div className="hold"><div className="reels" aria-hidden="true">{FILMS.map((f, i) => <div key={f} data-on={i === on || undefined}><Film name={f} on={i === on} loop={false} /></div>)}</div>
    <div className="w"><h2>Four checks before any quote</h2>
      <AnimatePresence mode="wait" initial={false}><motion.div key={on} className="ck" initial={{ opacity: 0, y: still ? 0 : 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: still ? 0 : -18 }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}><h3>{h}</h3><p className="lead">{d}</p><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></motion.div></AnimatePresence>
      <div className="cks" role="group" aria-label="Choose a check">{PROOF.map(([a], i) => <button key={a} aria-pressed={i === on} onClick={() => jump(i)}><Bar p={p} i={i} n={4} full={!!still && i <= on} /><span>{a}</span></button>)}</div></div></div></section>;
}
function Bar({ p, i, n, full }: { p: MotionValue<number>; i: number; n: number; full: boolean }) { const x = useTransform(p, (v) => (full ? 1 : Math.min(1, Math.max(0, v * n - i)))); return <i><motion.b style={{ scaleX: x }} /></i>; }

const STEPS = [
  ["Qualification call", "A senior desk representative learns what you trade, how much and how you settle.", ""],
  ["Welcome package", "You get your representative's contact details, a document checklist and a timeline.", "Within 24 hours"],
  ["Identity and compliance review", "Our compliance team reviews your documents and source of funds.", "3 to 5 business days"],
  ["Approval and account setup", "A TMX officer contacts you personally with your portal access and membership tier.", ""],
  ["Settlement test", "We test your wire details and wallet addresses with a small transaction.", "Before any trade"],
  ["Onboarding call", "Your representative covers quotes, how long they hold, settlement and emergency contacts.", "30 minutes"],
  ["First trade", "Senior operations staff oversee your first trade from quote to settlement.", ""],
];
/** The steps travel sideways past a fixed point of light as you scroll. */
function Process() {
  const { ref, p, on, still } = useParts(7), track = useRef<HTMLOListElement>(null), x = useTransform(p, (v) => { const t = track.current; if (!t || still) return 0; const one = (t.children[1] as HTMLElement).offsetLeft - (t.children[0] as HTMLElement).offsetLeft; return -one * Math.min(6, Math.max(0, (v * 7 - 0.5) * (6 / 6))); });
  const line = useTransform(p, (v) => (still ? 1 : 0.02 + v * 0.98));
  return <section className="road rel" id="process" ref={ref}><div className="hold"><div className="w rtop"><h2>From first call to first trade</h2><p className="lead">You always know the next step and who is handling it.</p></div>
    <div className="w rmid"><motion.ol ref={track} style={{ x }}>{STEPS.map(([h, d, t], i) => <li key={h} data-on={still || i === on || undefined}><strong aria-hidden="true">{i + 1}</strong><i className="dot" aria-hidden="true" /><h3>{h}</h3><p>{d}</p>{t && <span>{t}</span>}</li>)}</motion.ol></div>
    <div className="rail" aria-hidden="true"><motion.i style={{ scaleX: line }} /></div></div></section>;
}

const YES = ["Institutional investors", "Corporate treasury departments", "Family offices", "Digital asset funds", "High net worth individuals"];
const NO = ["Chains of brokers", "Intermediaries who cannot introduce the owner of the funds", "Screenshots or forwarded emails as proof of funds", "Anyone whose source of funds cannot be evidenced"];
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
    <Rise under="#050b14"><Book /></Rise><Rise under="#050b14" slit><Proof /></Rise><Process />
    <Rise under="#050b14"><section className="fit band rel"><Photo name="hall" /><div className="w"><Title>Who the desk is for</Title>
      <div className="sides"><div><h3>We work with</h3><ul>{YES.map((x) => <li key={x}>{x}</li>)}</ul></div><div className="not"><h3>We turn away</h3><ul>{NO.map((x) => <li key={x}>{x}</li>)}</ul></div></div></div></section></Rise>
    <Rise under="#050b14"><section className="band price"><div className="w"><div className="fh"><Title>What it costs</Title><p className="lead">These are the published desk rates for each membership. Pricing on large volume is negotiated with the desk.</p></div>
      <Rates />
      <p className="mins"><span><b>$5,000</b> minimum opening trade</span><span><b>$100,000</b> or more per trade preferred</span></p></div></section></Rise>
    <section className="talkto band rel"><Near className="fill"><div className="closing"><Flow /></div></Near><div className="w talk"><Title>Talk to the desk</Title><p className="lead">Tell us what you want to trade and roughly how much. A senior representative will arrange your qualification call.</p><Call>Request a qualification call</Call></div></section></main></>;
}
