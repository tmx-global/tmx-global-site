// Buying and selling, shown as a market. Trades play one after another; the buttons run one straight away.
import { useEffect, useRef, useState } from "react";
import { calm, clamp, ease, useFrame, usePointer } from "./kit";
import { Near, Title, usd } from "./parts";
type Deal = { sell: boolean; coin: "USDT" | "USDC"; whole: number; id: number };
const RUN: [boolean, "USDT" | "USDC", number][] = [[true, "USDT", 250000], [false, "USDC", 500000], [true, "USDC", 1000000], [false, "USDT", 750000]];
const STEPS = ["Order in", "Price agreed", "Settled"], LONG = 5.2, REST = 2.4;
function Field({ at }: { at: () => [number, boolean] }) {
  const ref = useRef<HTMLDivElement>(null), p = usePointer(ref), m = useRef<ReturnType<typeof import("./market3d").mountMarket> | null>(null);
  useEffect(() => { let gone = false; import("./market3d").then((x) => { if (gone || !ref.current) return; try { m.current = x.mountMarket(ref.current); } catch { /* No WebGL: the amounts still tell the trade. */ } }).catch(() => {}); return () => { gone = true; m.current?.stop(); m.current = null; }; }, []);
  useFrame(ref, (t, d) => { const [q, sell] = at(); m.current?.draw(q, sell, t, d, calm ? { x: 0, y: 0, on: false } : p.current); });
  return <div className="fill" ref={ref} />;
}
export default function Trade() {
  const root = useRef<HTMLElement>(null), got = useRef<HTMLElement>(null), [deal, setDeal] = useState<Deal>({ sell: true, coin: "USDT", whole: 250000, id: 0 }), [step, setStep] = useState(0), clock = useRef(0), live = useRef(deal), next = useRef(0); live.current = deal;
  const start = (sell: boolean, coin: Deal["coin"], whole: number) => { clock.current = 0; setStep(0); setDeal((d) => ({ sell, coin, whole, id: d.id + 1 })); };
  const give = deal.sell ? `${deal.whole.toLocaleString("en-US")} ${deal.coin}` : usd(deal.whole * 100), take = (k: number) => { const { sell, coin, whole } = live.current; return sell ? usd(Math.round(whole * k) * 100) : `${Math.round(whole * k).toLocaleString("en-US")} ${coin}`; };
  const q = () => (calm ? 1 : ease(clamp((clock.current - 0.7) / (LONG - 1.4))));
  useFrame(root, (_, d) => {
    clock.current += d; const k = q(), t = clock.current; if (got.current) got.current.textContent = take(k); root.current!.style.setProperty("--q", k.toFixed(3)); const s = calm || k > 0.985 ? 2 : k > 0.12 ? 1 : 0; setStep(s);
    if (!calm && t > LONG + REST) { next.current = (next.current + 1) % RUN.length; const [a, b, c] = RUN[next.current]; if (a === live.current.sell) next.current = (next.current + 1) % RUN.length; const [sell, coin, whole] = RUN[next.current]; start(sell, coin, whole); }
  });
  const pick = (sell: boolean, coin: Deal["coin"]) => start(sell, coin, deal.whole);
  return <section className="txm rel" data-light="50,60,.3" data-sell={deal.sell || undefined} ref={root}><Near className="txv"><Field at={() => [q(), live.current.sell]} /></Near>
    <div className="w txt1"><Title>Buy and sell digital dollars</Title><div className="txc"><div role="group" aria-label="Buy or sell"><button aria-pressed={!deal.sell} onClick={() => pick(false, deal.coin)}>Buy</button><button aria-pressed={deal.sell} onClick={() => pick(true, deal.coin)}>Sell</button></div><div role="group" aria-label="Digital asset">{(["USDT", "USDC"] as const).map((c) => <button key={c} aria-pressed={deal.coin === c} onClick={() => pick(deal.sell, c)}>{c}</button>)}</div></div></div>
    <div className="txa" role="img" aria-label={`Example: ${deal.sell ? "sell" : "buy with"} ${give}, receive ${take(1)}`}><p className="txg" key={`g${deal.id}`}><span>{deal.sell ? "You sell" : "You pay"}</span><b>{give}</b></p><p className="txr"><span>{deal.sell ? "You receive" : "You buy"}</span><b ref={got}>{take(calm ? 1 : 0)}</b></p></div>
    <div className="w txf"><ol>{STEPS.map((x, i) => <li key={x} data-on={i <= step || undefined}><i />{x}</li>)}</ol><div><p>Large trades go through the OTC desk at one agreed price, in either direction.</p><a className="txt" href="/otc">See the OTC desk</a></div><small>Example at 1 {deal.coin} = $1.00, before fees. The bars are an illustration, not market prices.</small></div></section>;
}
