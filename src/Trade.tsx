// Buying and selling, shown as an exchange: what you give crosses to the desk while what you get crosses back.
// Trades play one after another; the buttons run one straight away.
import { useEffect, useRef, useState } from "react";
import { calm, clamp, useFrame, usePointer } from "./kit";
import { Near, usd } from "./parts";
type Coin = "USDT" | "USDC"; type Deal = { sell: boolean; coin: Coin; whole: number; id: number; fresh: boolean };
const RUN: [boolean, Coin, number][] = [[true, "USDT", 250000], [false, "USDT", 500000], [true, "USDC", 1000000], [false, "USDC", 750000]];
const WAIT = 1.6, LONG = 5.4, REST = 2.8, GO = 0.6; // seconds still, trading, still; GO matches exchange3d
const landed = (q: number) => clamp((q - (1 - GO)) / GO), sent = (q: number) => clamp(q / GO);
const steps = (sell: boolean, coin: string) => ["You agree on one price", sell ? `Your ${coin} goes to the desk` : "Your dollars go to the desk", sell ? "Dollars land in your account" : `${coin} lands in your wallet`];
type View = { q: number; rise: number; deal: Deal };
function Field({ at }: { at: () => View }) {
  const ref = useRef<HTMLDivElement>(null), p = usePointer(ref), m = useRef<ReturnType<typeof import("./exchange3d").mountExchange> | null>(null), live = useRef(at); live.current = at;
  useEffect(() => { let gone = false; Promise.all([import("./exchange3d"), document.fonts.load('600 40px "Geist"').catch(() => {})]).then(([x]) => { if (gone || !ref.current) return; try { m.current = x.mountExchange(ref.current, () => live.current().deal.coin); } catch { /* No WebGL: the amounts still tell the trade. */ } }).catch(() => {}); return () => { gone = true; m.current?.stop(); m.current = null; }; }, []);
  useFrame(ref, (t, d) => { const v = at(); m.current?.draw(v.q, v.deal.sell, v.rise, t, d, calm ? { x: 0, on: false } : p.current); });
  return <div className="fill" ref={ref} />;
}
export default function Trade() {
  const root = useRef<HTMLElement>(null), got = useRef<HTMLElement>(null), mine = useRef<HTMLElement>(null), [deal, setDeal] = useState<Deal>({ sell: true, coin: "USDT", whole: 250000, id: 0, fresh: true }), [step, setStep] = useState(0), clock = useRef(0), live = useRef(deal), next = useRef(0); live.current = deal;
  const start = (sell: boolean, coin: Coin, whole: number) => { clock.current = 0; setStep(0); setDeal((d) => ({ sell, coin, whole, id: d.id + 1, fresh: sell === d.sell || coin !== d.coin })); };
  const say = (cash: boolean, n: number, coin: string) => (cash ? usd(Math.round(n) * 100) : `${Math.round(n).toLocaleString("en-US")} ${coin}`);
  const q = () => (calm ? 1 : clamp((clock.current - WAIT) / LONG)), at = () => ({ q: q(), rise: calm || !live.current.fresh ? 1 : clamp(clock.current / 1.1), deal: live.current });
  useFrame(root, (_, d) => {
    clock.current += d; const t = clock.current, k = q(), { sell, coin, whole } = live.current, inn = landed(k), out = sent(k);
    if (got.current) got.current.textContent = say(sell, whole * inn, coin); if (mine.current) mine.current.textContent = `${say(!sell, whole * (1 - out), coin)} left to send`;
    setStep(calm || k >= 1 ? 3 : inn > 0 ? 2 : k > 0 ? 1 : 0); if (!calm && t > WAIT + LONG + REST) { next.current = (next.current + 1) % RUN.length; start(...RUN[next.current]); }
  });
  const pick = (sell: boolean, coin: Coin) => start(sell, coin, deal.whole), { sell, coin, whole } = deal, give = say(!sell, whole, coin), take = say(sell, whole, coin);
  return <section className="txm rel" data-light="50,60,.5" data-sell={sell || undefined} ref={root}><Near className="txv"><Field at={at} /></Near>
    <div className="w txt1"><h2 key={`${sell}${coin}`}>{sell ? `Sell ${coin}, get dollars` : `Pay dollars, get ${coin}`}</h2><div className="txc"><div role="group" aria-label="Sell or buy"><button aria-pressed={sell} onClick={() => pick(true, coin)}>Sell</button><button aria-pressed={!sell} onClick={() => pick(false, coin)}>Buy</button></div><div role="group" aria-label="Digital asset">{(["USDT", "USDC"] as const).map((c) => <button key={c} aria-pressed={coin === c} onClick={() => pick(sell, c)}>{c}</button>)}</div></div></div>
    <div className="txa" role="img" aria-label={`Example: ${sell ? "sell" : "pay"} ${give}, get ${take}`}><p className="txg" key={deal.id}><span>{sell ? "You sell" : "You pay"}</span><b>{give}</b></p><svg viewBox="0 0 64 24" aria-hidden="true"><path d="M2 12h58M50 3l10 9-10 9" /></svg><p className="txr"><span>You get</span><b ref={got}>{calm ? take : say(sell, 0, coin)}</b></p></div>
    <div className="w txf"><div className="txl" aria-hidden="true"><p><b>Your side</b><span ref={mine} /></p><p><b>TMX OTC desk</b><span>One price for the whole trade</span></p></div>
      <ol>{steps(sell, coin).map((x, i) => <li key={i} data-on={i < step || undefined} data-now={i === step || undefined}><i>{i + 1}</i>{x}</li>)}</ol>
      <div className="txd"><small>Example at 1 {coin} = $1.00, before fees.</small><a className="txt" href="/otc">See the OTC desk</a></div></div></section>;
}
