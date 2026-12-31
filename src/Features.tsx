// What TMX does, in one compact section. Facts come from TMX's current site and published fee schedule.
import { useEffect, useRef, useState } from "react";
import { Morph } from "./Morph";
import { AnimatePresence, motion, useInView, useReducedMotion, useTransform } from "motion/react";
import { useScroll } from "./scroll";
import { SlidingNumber } from "./ui/sliding-number";
import Flow from "./Flow";
import { Near, Title } from "./parts";

export function Pair() {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(p, [0.1, 0.5], still ? ["0%", "0%"] : ["-34%", "0%"]), rotate = useTransform(p, [0.1, 0.5, 0.9], still ? [-10, -10, -10] : [-26, -10, -4]), y = useTransform(p, [0.1, 0.5, 0.9], still ? [0, 0, 0] : [90, 0, -26]);
  return <div className="pair" ref={ref} aria-hidden="true"><motion.div className="metal" style={{ x, rotate }}><b>TMX</b><i /><span>Black</span></motion.div>
    <motion.div className="phone" style={{ y }}><em /><div className="metal blue"><b>TMX</b><span>Virtual</span></div><p>Apple Pay</p><p>Google Pay</p></motion.div></div>;
}
function Fact({ n, tail = "", pre = "$", children }: { n: number; tail?: string; pre?: string; children: string }) {
  const ref = useRef<HTMLDivElement>(null), on = useInView(ref, { once: true, amount: 0.7 });
  return <div className="fact" ref={ref}><strong role="img" aria-label={`${pre}${n}${tail}`}>{pre}<SlidingNumber value={on ? n : 0} />{tail}</strong><p>{children}</p></div>;
}

export const Facts = () => <section className="factrow" data-light="60,70,.5"><div className="w facts"><Fact n={250} tail=",000">Daily card limit with Black</Fact><Fact n={1} tail=",000,000">Monthly card limit with Black</Fact><Fact n={3} tail=",750">Cash from ATMs every day</Fact><Fact n={150} pre="" tail="+">Countries where TMX cards are supported</Fact></div></section>;
export const Desk = () => <section className="desk2 rel" data-light="50,56,1" id="otc-desk"><Near className="fill"><Flow lift={-0.045} /></Near><div className="w"><div className="d2top"><Title>The TMX OTC desk</Title><p className="lead">Trade large amounts between dollars and USDT or USDC. You get one price for the whole order, and it settles directly with you.</p></div>
  <div className="d2end"><dl><div><dt>To open</dt><dd>$5,000</dd></div><div><dt>Preferred per trade</dt><dd>$100,000+</dd></div><div><dt>Prices per trade</dt><dd>One</dd></div></dl><a className="btn white" href="/otc">Explore the OTC desk</a></div><p className="d2note">Example trade, before the desk fee</p></div></section>;
const Ln = ({ a, b }: { a: string; b: string }) => <div className="sl"><span>{a}</span><b>{b}</b></div>;
const SHEETS = {
  iban: <><p>Account details</p><strong className="num">•••• •••• ••••</strong><Ln a="Account holder" b="Your name" /><Ln a="Type" b="Global IBAN" /><div className="chips">{["SWIFT", "SEPA", "ACH", "Local rails"].map((x) => <i key={x}>{x}</i>)}</div></>,
  send: <><p>Send to a member</p><strong className="num">$500.00</strong><Ln a="From" b="eWallet" /><Ln a="To" b="Another TMX member" /><Ln a="Fee with Black" b="$0.75" /></>,
  load: <><p>Crypto to card</p><ol className="ccl"><li><b>Crypto</b><span>USDT or USDC</span></li><li><b>Convert</b><span>To dollars</span></li><li><b>Load</b><span>TMX Black</span></li></ol><Ln a="Load fee" b="2.80%, min $2.50" /><Ln a="Daily card limit" b="$250,000" /></>,
  cash: <><p>Withdraw from an ATM</p><strong className="num">$3,750</strong><Ln a="Limit" b="Every day" /><Ln a="Fee with Black" b="1.50%" /><Ln a="Fee with Core" b="2.25%" /></>,
};
export const Sheet = ({ k }: { k: keyof typeof SHEETS }) => <div className="sheet1" aria-hidden="true">{SHEETS[k]}<small>Example</small></div>;
const JOBS: [keyof typeof SHEETS, string, string, string, string][] = [
  ["iban", "Get paid by wire", "A global IBAN in your name takes international wires.", "/#open", "Open an account"],
  ["load", "Spend digital assets", "TMX converts your crypto to dollars and loads your card in one smooth flow.", "/cards", "See the cards"],
  ["send", "Pay another member", "Send from your eWallet for a flat fee, from $0.75.", "/fees", "See the fees"],
  ["cash", "Take out cash", "Withdraw up to $3,750 a day from ATMs.", "/fees", "See ATM fees"],
];
/** One dark scene. Scrolling moves through four jobs, and the cloud of light becomes each one. */
export default function Features() {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }), [on, setOn] = useState(0);
  useEffect(() => p.on("change", (v) => { if (!still) setOn(Math.min(3, Math.floor(v * 4))); }), [p, still]);
  const jump = (n: number) => { if (still) return setOn(n); const e = ref.current!; scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * ((n + 0.5) / 4), behavior: "smooth" }); };
  return <section className="four rel" data-light="67,50,1|50,28,1" id="features" ref={ref}><span id="fiat" className="mark" /><div className="hold"><Near className="fcv"><Morph at={() => on} /></Near><div className="w">
    <div className="fl"><h2>One account does the work of four</h2>
      <ol>{JOBS.map(([k, a, b, h, l], i) => <li key={k} data-on={i === on || undefined}><h3><button aria-expanded={i === on} aria-controls={`j-${k}`} onClick={() => jump(i)}>{a}</button></h3>
        <motion.div id={`j-${k}`} initial={false} animate={{ height: i === on ? "auto" : 0, opacity: i === on ? 1 : 0, visibility: i === on ? "visible" : "hidden" }} transition={{ duration: still ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }} style={{ overflow: "hidden" }}><p>{b}</p><a className="txt" href={h}>{l}</a></motion.div></li>)}</ol></div>
    <div className="fr"><AnimatePresence initial={false} mode="wait"><motion.div key={on} initial={{ opacity: 0, y: still ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.35 }}><Sheet k={JOBS[on][0]} /></motion.div></AnimatePresence></div>
  </div></div></section>;
}
