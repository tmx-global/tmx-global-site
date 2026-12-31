// Crypto to dollars: a working converter under a beam of light, then one cloud of points that becomes coin, dollar and card.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useScroll } from "./scroll";
import SplitText from "./rb/SplitText";
import { Faq, Grid, Join } from "./Pages";
import { Icon } from "./icons";
import { Money, Near } from "./parts";
import { calm, Canvas, clamp, ease, phone } from "./kit";
const Laser = lazy(() => import("./rb/LaserFlow"));
const USES: [string, string, string][] = [["store", "Shop", "Pay in stores and online with your TMX card."], ["phone", "Tap", "Add your card to Apple Pay or Google Pay and tap to pay."], ["cash", "Cash", "Take out up to $3,750 a day from ATMs."], ["person", "Send", "Send it to another TMX member from your eWallet."]];
function Convert({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const [v, set] = useState("5,000"), [coin, setC] = useState("USDT"), [k, setK] = useState(0), cents = +(v.replace(/\D/g, "") || 0) * 100, g = coin === "USDT" ? "₮" : "$";
  return <div className="cvbox"><div className="fallc" aria-hidden="true"><i>{g}</i><i>{g}</i></div><div className="conv lit" ref={box}><label htmlFor="cv-amt">You convert</label><div className="cvrow"><input id="cv-amt" inputMode="numeric" autoComplete="off" value={v} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 7); set(d ? (+d).toLocaleString("en-US") : ""); }} /><div className="sw" role="group" aria-label="Coin">{["USDT", "USDC"].map((x) => <button key={x} aria-pressed={x === coin} onClick={() => setC(x)}>{x}</button>)}</div></div>
    <div className="cvout"><span>Dollars to use</span><Money cents={cents} /></div>
    <div className="uses" role="group" aria-label="What you can do with it">{USES.map(([i, a], n) => <button key={a} aria-pressed={n === k} onClick={() => setK(n)}><Icon name={i} />{a}</button>)}</div><p className="usesay" aria-live="polite">{USES[k][2]}</p><small>Example at 1 {coin} = $1.00, before fees.</small></div></div>;
}
const N = phone ? 2400 : 5200;
type G = CanvasRenderingContext2D;
function points(f: (g: G) => void) { const c = document.createElement("canvas"); c.width = 400; c.height = 260; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = g.strokeStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; f(g); const d = g.getImageData(0, 0, 400, 260).data, o: number[][] = []; for (let y = 0; y < 260; y += 1.5) for (let x = 0; x < 400; x += 1.5) if (d[((y | 0) * 400 + (x | 0)) * 4 + 3] > 120) o.push([x - 200, y - 130]); return Array.from({ length: N }, () => o[(Math.random() * o.length) | 0] ?? [0, 0]); }
const STEPS = [["Send USDT or USDC", "It arrives in the crypto wallet inside your TMX account."], ["TMX converts it to dollars", "You see the amount and the fee before you agree."], ["Your card is loaded", "The dollars land on your card, ready for a store, a website or an ATM."]];
function Becoming() {
  const ref = useRef<HTMLElement>(null), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }), [i, setI] = useState(0), v = useRef(0);
  useEffect(() => p.on("change", (x) => setI(clamp(Math.floor(x * 3), 0, 2))), [p]);
  const P = useMemo(() => [points((g) => { g.lineWidth = 9; g.beginPath(); g.arc(200, 130, 114, 0, 7); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(200, 130, 97, 0, 7); g.stroke(); g.lineWidth = 15; g.beginPath(); g.moveTo(148, 92); g.lineTo(252, 92); g.moveTo(200, 92); g.lineTo(200, 188); g.stroke(); g.lineWidth = 7; g.beginPath(); g.ellipse(200, 124, 66, 15, 0, 0, 7); g.stroke(); }), points((g) => { g.font = "600 236px Geist,sans-serif"; g.fillText("$", 200, 142); }), points((g) => { g.lineWidth = 7; g.beginPath(); g.roundRect(30, 26, 340, 214, 18); g.stroke(); g.textAlign = "left"; g.font = "600 52px Geist,sans-serif"; g.fillText("TMX", 58, 74); g.lineWidth = 4; g.beginPath(); g.roundRect(58, 112, 54, 40, 8); g.stroke(); g.font = "500 25px Geist,sans-serif"; g.fillText("Black", 58, 208); for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(322, 74, 10 + q * 10, -0.8, 0.8); g.stroke(); } }), Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random() * 6.283])], []);
  const off = useMemo(() => new Float32Array(N * 2), []);
  return <section className="becom rel" data-light="68,50,1|50,40,1" ref={ref}><div className="hold"><Near className="bcv"><Canvas draw={(g, w, h, t, m) => {
    const s = clamp(p.get() * 3 - 0.5, 0, 2), to = calm ? Math.round(s) : s; v.current += (to - v.current) * (calm ? 1 : 0.12); const a = Math.min(1, Math.floor(v.current)), f = ease((v.current - a - 0.2) / 0.6), k = Math.min(w / 470, h / 330), mx = m.x * w, my = m.y * h, R = 90; g.globalCompositeOperation = "lighter";
    for (let n = 0; n < N; n++) { const q = P[3][n], u = ease(clamp(f * 1.6 - q[0] * 0.6)), A = P[a][n], B = P[a + 1][n], sw = Math.sin(u * Math.PI) * (50 + q[1] * 130), br = calm ? 0 : Math.sin(t * 1.1 + q[2]) * 0.9; let x = w / 2 + (A[0] + (B[0] - A[0]) * u + Math.cos(q[2] + u * 4) * sw + br) * k, y = h / 2 + (A[1] + (B[1] - A[1]) * u + Math.sin(q[2] + u * 4) * sw * 0.7) * k;
      let ox = off[n * 2] * 0.9, oy = off[n * 2 + 1] * 0.9; if (m.on) { const dx = x + ox - mx, dy = y + oy - my, d = Math.hypot(dx, dy); if (d < R) { const z = ((R - d) / R) * 9; ox += (dx / (d || 1)) * z; oy += (dy / (d || 1)) * z; } } off[n * 2] = ox; off[n * 2 + 1] = oy; x += ox; y += oy;
      const b = 0.35 + 0.65 * q[1], r = (q[1] > 0.92 ? 2.3 : 1.35) * Math.max(1, k * 0.75); g.fillStyle = `rgba(${(140 + 100 * b) | 0},${(200 + 45 * b) | 0},255,${b})`; g.fillRect(x, y, r, r); } }} /></Near>
    <div className="w"><h2>You take one step. TMX does the rest.</h2><ol>{STEPS.map(([a, b], n) => <li key={a} data-on={n === i || undefined}><h3>{a}</h3><p>{b}</p></li>)}</ol></div></div></section>;
}
export default function Crypto() {
  const box = useRef<HTMLDivElement>(null), [mid, setMid] = useState(phone ? 0.5 : 0.72);
  useEffect(() => { const f = () => { const r = box.current!.getBoundingClientRect(); setMid((r.left + r.width / 2) / document.documentElement.clientWidth); }; f(); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  return <main><section className="cryh rel" data-light="66,60,1|60,60,1"><Near className="fill laser"><Suspense fallback={null}><Laser surfaceRef={box} color="#4aa8ee" beamPosition={mid} intensity={1.35} beamWidth={1.7} flare={1.15} spread={0.8} spill={0} fog={0.35} dust={1} streaks={1} dots={0} mouseInteraction paused={calm} /></Suspense></Near>
    <div className="w"><div><SplitText tag="h1" text="Turn crypto into money you can spend" splitType="words" effect="rise" trigger="load" delay={50} duration={0.9} textAlign="left" /><p className="lead">TMX converts your USDT or USDC to dollars, then loads your card. One smooth flow, start to finish.</p><div className="act"><a className="btn white" href="/#open">Open an account</a><a className="txt" href="/cards">See the cards</a></div></div><Convert box={box} /></div></section>
    <Becoming />
    <section className="band tbl" data-light="30,50,.45"><div className="w"><Grid cap="What each membership pays" names={["Load card", "Unload card", "Digital asset wallet", "ATM withdrawal"]} /><p className="note">Published rates. Percentage fees apply to the transaction value, and where a minimum is shown, the greater of the two applies.</p></div></section>
    <Faq keys={["crypto", "phone", "size", "cost"]} /><Join h="Make your crypto useful" /></main>;
}
