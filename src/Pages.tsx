// The Accounts and Cards pages, and the questions section. Facts come from TMX's published site and fee schedule.
import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import SplitText from "./rb/SplitText";
import Dial from "./Dial";
import { Tilted } from "./Live";
import { COLS, PRICE, ROWS } from "./data";
import Features, { Pair } from "./Features";
import Pockets from "./Pockets";
import Finishes from "./Finishes";
import Doorway, { useArrive } from "./Doorway";
import { Icon } from "./icons";
import { Near, Title } from "./parts";

const row = (name: string) => ROWS.find((r) => r[0] === name)!.slice(1);
type QA = [string, ReactNode];
const ALL: Record<string, QA> = {
  who: ["Who can open an account?", "People and businesses that meet the eligibility and compliance requirements. You must be at least 18, have an invitation from a member, and complete identity verification."],
  time: ["How long does it take?", "Most applications are reviewed in 1 to 3 business days once every document is in. Some take longer when more checks are needed."],
  cost: ["What does it cost?", <>You pay once to activate a membership, from $75 for Core to $1,000 for Black. After that you pay the published fees. <a href="/fees">Work out a fee</a>.</>],
  crypto: ["Which digital assets can I use?", "USDT and USDC are the main ones, and they sit in a crypto wallet beside your eWallet. The Crypto page shows the wider list, which is to be confirmed. When you want to spend, TMX converts them to dollars and loads your card in one flow."],
  phone: ["Can I pay with my phone?", "Yes. Add your virtual card to Apple Pay or Google Pay."],
  where: ["Are TMX cards supported in my country?", <>TMX cards are supported in more than 150 countries. <a href="/#countries">Check yours on the map</a>.</>],
  size: ["What if I need to trade a large amount?", <>Use the <a href="/otc">OTC desk</a>. It opens at $5,000 and quotes one price for the whole trade.</>],
  metal: ["Which cards are metal?", "Black members carry a metal card. Every membership includes a virtual card and a physical card."],
};
export function Faq({ keys = ["who", "time", "cost", "crypto", "phone", "where", "size"] }: { keys?: string[] }) {
  const [on, setOn] = useState<string | null>(keys[0]);
  return <section className="faq band" data-light="16,46,.55" id="questions"><div className="w"><div><Title>Questions people ask first</Title><p className="lead">Need something else? Write to <a href="mailto:info@tmxglobal.io">info@tmxglobal.io</a>.</p></div>
    <div>{keys.map((k) => <div className="qa" key={k}><h3><button aria-expanded={on === k} aria-controls={`a-${k}`} onClick={() => setOn(on === k ? null : k)}>{ALL[k][0]}<i /></button></h3>
      <motion.div id={`a-${k}`} initial={false} animate={{ height: on === k ? "auto" : 0, opacity: on === k ? 1 : 0, visibility: on === k ? "visible" : "hidden" }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} style={{ overflow: "hidden" }}><p>{ALL[k][1]}</p></motion.div></div>)}</div></div></section>;
}
/** The ending of the Cards page: the card stands up, swings open and lights the floor. */
function CardDoor() { const ref = useRef<HTMLElement>(null), v = useArrive(ref), hot = useRef(false), set = (b: boolean) => () => { hot.current = b; }; return <section className="join doorj rel" data-light="50,40,.35" ref={ref}><Doorway at={() => (v.current > 0.3 ? (hot.current ? 0.94 : 0.8) : 0)} /><div className="w"><h2>Choose your card</h2><a className="btn white" href="/#open" onPointerEnter={set(true)} onPointerLeave={set(false)} onFocus={set(true)} onBlur={set(false)}>Open an account</a></div></section>; }
/** The ending of the other inner pages. */
export const Join = ({ h }: { h: string }) => <section className="join calmj rel" data-light="50,60,.7"><div className="w"><h2>{h}</h2><a className="btn white" href="/#open">Open an account</a></div></section>;
export const Grid = ({ names, cap }: { names: string[]; cap: string }) => <div className="scroll" tabIndex={0} role="region" aria-label={cap}><table><caption>{cap}</caption><thead><tr><th scope="col">Fee</th>{COLS.map((c) => <th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{names.map((n) => <tr key={n}><th scope="row">{n}</th>{row(n).map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div>;

export const AccountsPage = () => <main>
  <section className="hero4 acch rel" data-light="50,70,.8"><Dial /><div className="w"><SplitText tag="h1" text="One account for money that moves across borders" splitType="words" effect="rise" trigger="load" delay={50} duration={0.9} textAlign="center" />
    <p className="lead">Receive wires to an IBAN in your name. Hold dollars, euros and digital assets. Convert, send and spend from one place.</p><div className="act"><a className="btn white" href="/#open">Open an account</a><a className="txt" href="/fees">See the fees</a></div><Tilted /></div></section>
  <Pockets /><Features />
  <section className="band tbl" data-light="30,50,.45"><div className="w"><Grid cap="Account fees by membership" names={["E-wallet monthly fee", "E-wallet activation and KYC, one time", "Digital asset wallet", "E-wallet to digital assets", "Transfer to another member"]} /><p className="note">Percentage fees apply to the transaction value. Fees can change with notice.</p></div></section>
  <Faq keys={["who", "time", "crypto", "size"]} /><Join h="Give your money one address" /></main>;

const CMP: [string, string[]][] = [["Activation, one time", COLS.map((c) => PRICE[c as keyof typeof PRICE])], ["Load card", row("Load card")], ["ATM withdrawal", row("ATM withdrawal")], ["Card monthly fee", row("Card monthly fee")], ["OTC desk", row("OTC desk")]];
export const CardsPage = ({ fan }: { fan: ReactNode }) => { const [k, setK] = useState(0); return <main>
  <section className="ph cards rel dark" data-light="72,50,1|50,72,1"><div className="w"><div><SplitText tag="h1" text="A card for the way you spend" splitType="words" effect="rise" trigger="load" delay={50} duration={0.9} textAlign="left" />
    <p className="lead">Every membership includes a virtual card and a physical card. Load what you plan to spend and keep the rest in your wallet.</p><div className="act"><a className="btn white" href="#compare">Compare cards</a><a className="txt" href="/#countries">Check your country</a></div></div><div className="stage" role="img" aria-label="Four TMX cards: Core, Gold, Signature and Black"><Near className="fill">{fan}</Near></div></div></section>
  <Finishes />
  <section className="band cmp" data-light="62,34,.6" id="compare"><div className="w"><div className="fh"><Title>Compare the four memberships</Title><p className="lead">The limits are the same on all of them. Higher memberships cost more to activate and lower most fees.</p></div>
    <div className="pickc" role="group" aria-label="Choose a membership">{COLS.map((c, i) => <button key={c} aria-pressed={i === k} onClick={() => setK(i)}>{c}</button>)}</div>
    <div className="scroll"><table><caption className="sr">Memberships compared</caption><thead><tr><td />{COLS.map((c, i) => <th scope="col" key={c} data-k={i === k || undefined}><div className={`chipc r-${c}`}><b>TMX</b><span>{c}</span></div></th>)}</tr></thead><tbody>{CMP.map(([n, v]) => <tr key={n}><th scope="row">{n}</th>{v.map((x, i) => <td key={i} data-k={i === k || undefined}>{x}</td>)}</tr>)}</tbody></table></div></div></section>
  <section className="use band" data-light="78,52,.9|50,66,.9"><div className="w"><div><Title>In your pocket and on your phone</Title><ul>{[["store", "In stores and online", "Pay with the physical card or the virtual one."], ["phone", "By phone", "Add your card to Apple Pay or Google Pay."], ["cash", "In cash", "Withdraw up to $3,750 a day from ATMs."], ["metal", "In metal", "Black members carry a metal card."]].map(([i, a, b]) => <li key={a}><Icon name={i} /><div><b>{a}</b><span>{b}</span></div></li>)}</ul></div><Pair /></div></section>
  <Faq keys={["metal", "phone", "where", "cost"]} /><CardDoor /></main>; };
