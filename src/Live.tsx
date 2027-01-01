// The opening, and the example account shown on the Fees page. Every figure in the account is an example and is labelled as one.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useTransform } from "motion/react";
import { useScroll } from "./scroll";
import { Magnetic } from "./ui/magnetic";
import Headline, { Welcome } from "./Headline";
import Routes from "./Routes";
import { Money, usd } from "./parts";

type Ev = { t: string; d: string; c: number };
const START = 4825000, PAST: Ev[] = [{ t: "Card payment", d: "Online store", c: -8640 }, { t: "Member transfer", d: "Received", c: 120000 }, { t: "ATM withdrawal", d: "Cash", c: -40000 }];
const LOOP: Ev[] = [{ t: "International wire", d: "Received by SWIFT", c: 2500000 }, { t: "Card payment", d: "Hotel, TMX Black", c: -124000 }, { t: "Member transfer", d: "Sent", c: -50000 }, { t: "Bank transfer", d: "Received by SEPA", c: 640000 }, { t: "ATM withdrawal", d: "Cash", c: -30000 }];
const Bit = ({ e }: { e: Ev }) => <><i className={e.c > 0 ? "in" : "go"} /><div><b>{e.t}</b><span>{e.d}</span></div><strong className={e.c > 0 ? "up" : ""}>{e.c > 0 ? "+" : "-"}{usd(Math.abs(e.c))}</strong></>;

export function Account() {
  const still = useReducedMotion(), ref = useRef<HTMLDivElement>(null), [n, setN] = useState(0);
  useEffect(() => {
    if (still) return; let id = 0;
    const io = new IntersectionObserver((all) => { const x = all[all.length - 1]; clearInterval(id); if (x.isIntersecting) id = window.setInterval(() => setN((v) => (v + 1) % (LOOP.length + 1)), 2600); });
    io.observe(ref.current!); return () => { clearInterval(id); io.disconnect(); };
  }, [still]);
  const done = LOOP.slice(0, n), bal = START + done.reduce((a, e) => a + e.c, 0), list = [...done.map((e, i) => ({ ...e, k: `n${i}` })).reverse(), ...PAST.map((e, i) => ({ ...e, k: `p${i}` }))].slice(0, 5), now = LOOP[n - 1];
  return <div className="acc" ref={ref} role="img" aria-label="Example of a TMX account: a wire arrives, a card payment and a member transfer go out, and the balance updates">
    <div className="acc-top"><b>TMX</b><span>Example account</span></div>
    <div className="acc-main"><p>US dollar balance</p><div className="acc-bal"><Money cents={bal} /></div>
      <div className="acc-do"><span>Receive</span><span>Convert</span><span>Send</span><span>Load card</span></div>
      <ul><AnimatePresence initial={false} mode="popLayout">{list.map((e) => <motion.li key={e.k} layout={!still} initial={{ opacity: 0, y: -34 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}><Bit e={e} /></motion.li>)}</AnimatePresence></ul></div>
    <div className="acc-side"><p>Also in your account</p>{[["€", "Euro", "€8,400.00"], ["T", "USDT", "12,000.00"], ["C", "USDC", "6,500.00"]].map(([a, b, c]) => <div key={b} className={`hold1 h-${a === "€" ? "e" : a}`}><i>{a}</i><b>{b}</b><span>{c}</span></div>)}
      <div className="metal"><b>TMX</b><i /><span>Black</span></div></div>
    <AnimatePresence>{now && <motion.div key={n} className="ping" initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}><Bit e={now} /></motion.div>}</AnimatePresence>
  </div>;
}

/** The two minute film. It shows a still with a play button and loads nothing until it is pressed. */
function Intro() {
  const [on, set] = useState(false);
  if (on) return <div className="intro"><video src="/tmx-global.mp4" poster="/tmx-global.webp" controls autoPlay playsInline /></div>;
  return <div className="intro"><button type="button" onClick={() => set(true)} aria-label="Play the TMX Global film, two minutes">
    <picture><source media="(max-width:820px)" srcSet="/tmx-global-phone.webp" /><img src="/tmx-global.webp" alt="" width={1280} height={720} /></picture><span className="play" aria-hidden="true"><i /></span><span className="len" aria-hidden="true">Click to watch the video</span></button></div>;
}

/** The opening: the headline over the Atlantic at night, with one payment crossing it at a time. */
export default function Hero() {
  return <section className="hero4 world4 rel" data-light="50,82,.55|50,72,.55"><Routes />
    <div className="w"><Headline text="Finally, a platform for people who take banking seriously." />
      <Welcome /><p className="lead">Global accounts, cards and an OTC desk, built for serious money.</p>
      <Intro />
      <div className="act"><Magnetic intensity={0.25} range={120}><a className="btn white" href="/#open">Open an account</a></Magnetic><a className="txt" href="#cards">See the cards</a></div></div><p className="eg">Example payments</p></section>;
}
/** The live example account, tilting flat as it scrolls into view. */
export function Tilted() {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "start 12%"] });
  const rotateX = useTransform(p, [0.2, 1], still ? [0, 0] : [28, 0]), scale = useTransform(p, [0.2, 1], still ? [1, 1] : [0.92, 1]);
  return <div className="tiltbox" ref={ref}><motion.div style={{ rotateX, scale }}><Account /></motion.div></div>;
}
