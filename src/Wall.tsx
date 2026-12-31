// Home: a wall of payments from everywhere folds flat into one statement as you scroll. Payments are examples.
import { useRef } from "react";
import { motion, useReducedMotion, useTransform, useMotionValue, useSpring } from "motion/react";
import { useScroll } from "./scroll";
import { Title, usd } from "./parts";
const TX: [string, string, number][] = [["International wire", "SWIFT", 2500000], ["Hotel", "Paris, by card", -124000], ["Member transfer", "Received", 120000], ["ATM withdrawal", "Madrid", -40000], ["USDT converted", "To dollars", 1200000], ["Bank transfer", "SEPA", 640000], ["Online store", "By card", -8640], ["Card loaded", "From eWallet", -150000], ["OTC trade", "Settled", 25000000], ["USDC converted", "To dollars", 650000], ["Restaurant", "Lisbon, by card", -21250]];
const MID = [0, 1, 4, 2, 6, 5], IN = MID.reduce((a, i) => a + Math.max(0, TX[i][2]), 0), OUT = MID.reduce((a, i) => a + Math.min(0, TX[i][2]), 0);
const Tile = ({ i }: { i: number }) => { const [a, b, c] = TX[i % TX.length]; return <div className="wt lit"><b>{a}</b><span>{b}</span><strong data-in={c > 0 || undefined}>{c > 0 ? "+" : "-"}{usd(Math.abs(c))}</strong></div>; };
export default function Wall() {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const k = useTransform(p, [0.12, 0.72], still ? [1, 1] : [0, 1]), mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 }), my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const e = (v: number) => v * v * (3 - 2 * v);
  const transform = useTransform([k, mx, my], ([v, x, y]: number[]) => { const q = 1 - e(v); return `rotateX(${44 * q + y * -7 * (0.35 + q)}deg) rotateY(${x * 9 * (0.35 + q)}deg) rotateZ(${-20 * q}deg) scale(${1 + 0.14 * q})`; });
  const gap = useTransform(k, (v) => `${16 * (1 - e(v))}px`), side = useTransform(k, [0.35, 0.85], [1, 0]), top = useTransform(k, [0.8, 1], [0, 1]), line = useTransform(k, (v) => (v > 0.9 ? 1 : 0));
  const cols = [0, 1, 2, 3, 4].map((c) => useTransform(k, (v) => `translate3d(${(2 - c) * 104 * e(v)}%,${[-9, 7, 0, -5, 10][c] * (1 - e(v))}%,${-60 * e(v) * Math.abs(c - 2)}px)`));
  const move = (ev: React.PointerEvent) => { if (ev.pointerType !== "mouse" || still) return; mx.set(ev.clientX / innerWidth - 0.5); my.set(ev.clientY / innerHeight - 0.5); };
  return <section className="wallx rel" data-light="70,52,.9|50,66,.8" ref={ref} onPointerMove={move}><div className="hold"><div className="wstage" role="img" aria-label="Example payments from different places folding into one statement"><motion.div className="wplane" style={{ transform }}>
    {cols.map((t, c) => <motion.div key={c} className={`wcol${c === 2 ? " mid" : ""}`} style={{ transform: t, gap, opacity: c === 2 ? 1 : side }}>{c === 2 ? <>{MID.map((i) => <Tile key={i} i={i} />)}<motion.div className="wsum" style={{ opacity: top }}><span>In <b>{usd(IN)}</b></span><span>Out <b>{usd(-OUT)}</b></span></motion.div></> : [0, 1, 2, 3, 4, 5, 6].map((r) => <Tile key={r} i={r * 3 + c * 5} />)}</motion.div>)}</motion.div></div>
    <div className="w"><div><Title>Every payment. One place.</Title><p className="lead">Wires, card payments, crypto and cash, from every country you deal with, in a single statement.</p><a className="txt" href="/accounts">See the account</a></div><motion.p className="eg" style={{ opacity: line }}>Example payments</motion.p></div></div></section>;
}
