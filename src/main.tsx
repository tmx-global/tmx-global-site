import { createRoot } from "react-dom/client";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useScroll } from "./scroll";
import Lenis from "lenis";
import { Money, Near, Safe, Title } from "./parts";
import Hero from "./Live";
import Who from "./Who";
import Wall from "./Wall";
import { Icon } from "./icons";
import { LOAD1K } from "./Finishes";
import { calm } from "./kit";
import { COLS, PRICE, ROWS, TIERS } from "./data";
import { AccountsPage, CardsPage, Faq, Join } from "./Pages";
import { Desk } from "./Features";
import { extra, forwardOld, load, PAGES, pageOf, type Page } from "./route";
import "./site.css";
import { cursor } from "./cursor";
import Scene from "./Scene";
import { Magnetic } from "./ui/magnetic";
import { ScrollProgress } from "./ui/scroll-progress";
import { BorderTrail } from "./ui/border-trail";

const Bend = lazy(() => import("./rb/RippleGrid"));
const World = lazy(() => import("./world/World"));
const LIVE = "https://www.tmxglobal.io";

function Cards({ mode, at }: { mode: "fan" | "reel" | "macro"; at: () => number }) {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion(), [ready, setReady] = useState(false);
  const live = useRef(at); live.current = at;
  useEffect(() => {
    if (!ref.current || (still && mode === "fan")) return;
    let stop = () => {}, gone = false;
    Promise.all([import("./cards3d"), document.fonts.load("600 40px 'Geist'").catch(() => {})]).then(([{ mountCards }]) => {
      if (gone || !ref.current) return;
      try { stop = mountCards(ref.current, mode, () => live.current(), () => setReady(true)); } catch { /* No WebGL: the still picture stays. */ }
    }).catch(() => {});
    return () => { gone = true; stop(); };
  }, [mode, still]);
  return <div ref={ref} className={mode}>
    {mode === "fan" && <img src="/cards.webp" width={1500} height={1448} alt="" style={{ opacity: ready ? 0 : still ? 1 : 0 }} />}
  </div>;
}

function Reel() {
  const ref = useRef<HTMLElement>(null), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const still = useReducedMotion(), [i, setI] = useState(0), tier = () => Math.min(3, Math.max(0, Math.round(p.get() * 3)));
  useEffect(() => p.on("change", () => { if (!still) setI(tier()); }), [p, still]);
  const jump = (n: number) => { if (still) return setI(n); const e = ref.current!, y = e.getBoundingClientRect().top + scrollY + ((e.offsetHeight - innerHeight) * n) / 3; lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y }); };
  return <section className="dark pin rel" data-light="70,52,.8|50,26,.8" id="cards" ref={ref}><div className="hold">
    <div className="w"><div><h2>Multiple banking packages with card issuing.</h2>
      <p className="lead"><b className="swap1">Swap and spend globally.</b> Every package includes a virtual card and a physical card. Black is metal.</p>
      <div className="sum"><Money cents={LOAD1K[i]} /></div><p>To load $1,000 with {TIERS[i]}</p>
      <div className="tiers">{TIERS.map((t, n) => <button key={t} aria-pressed={n === i} onClick={() => jump(n)}><span>{t}</span><i /><span>{PRICE[t]} once</span></button>)}</div></div>
      <div className="cv"><Near className="fill"><Cards mode="reel" at={() => (still ? i : tier())} /></Near></div></div>
  </div></section>;
}

// Integer cents and basis points only. [fixed cents, basis points, minimum cents] for Black, Gold, Signature, Core.
const FEES: Record<string, { label: string; r: number[][]; max?: number; via: string[] }> = {
  load: { label: "Loading my card", r: [[0, 280, 250], [0, 290, 300], [0, 300, 300], [0, 400, 300]], via: ["E-wallet", "TMX card"] },
  otc: { label: "Using the OTC desk", r: [[3500, 250, 0], [4000, 250, 0], [5000, 260, 0], [6000, 265, 0]], via: ["Your funds", "OTC desk", "Settled trade"] },
  atm: { label: "Withdrawing at an ATM", r: [[0, 150, 0], [0, 175, 0], [0, 200, 0], [0, 225, 0]], max: 375000, via: ["TMX card", "ATM", "Cash"] },
  conv: { label: "Converting to digital assets", r: [[400, 100, 0], [500, 110, 0], [500, 125, 0], [500, 135, 0]], via: ["E-wallet", "USDT or USDC"] },
  send: { label: "Sending to a member", r: [[75, 0, 0], [90, 0, 0], [100, 0, 0], [150, 0, 0]], via: ["E-wallet", "Another member"] },
  unl: { label: "Unloading my card", r: [[0, 200, 0], [0, 250, 0], [0, 300, 0], [0, 325, 0]], via: ["TMX card", "E-wallet"] },
};
const hot = (window as any).claude?.hot;

function Fees() {
  const [all, setAll] = useState(true), [act, setAct] = useState<string>(hot?.data?.a ?? "load"), [amt, setAmt] = useState<string>(hot?.data?.m ?? "2,500");
  useEffect(() => { hot?.snapshot?.(() => ({ a: act, m: amt })); }, [act, amt]);
  const f = FEES[act] ?? FEES.load, m = amt.replace(/[$,\s]/g, "").match(/^(\d{1,9})(?:\.(\d{0,2}))?$/);
  const cents = m ? +m[1] * 100 + +(m[2] || "").padEnd(2, "0") : 0;
  const bad = !cents ? "Enter an amount, such as 2,500." : f.max && cents > f.max ? "The ATM limit is $3,750 a day." : "";
  const fee = f.r.map(([a, b, n]) => Math.max(a + Math.round((cents * b) / 10000), n)), top = Math.max(...fee);
  return <section className="band rel fees dark" data-light="66,46,.8|50,30,.7" id="fees"><Near className="fill bend"><Suspense fallback={null}><Bend color="#4aa8ee" cellSize={72} glow={0.5} opacity={0.42} rippleStrength={0.9} rippleInterval={5} fade={0.7} paused={calm} /></Suspense></Near><div className="w">
    <div className="fh"><Title as="h1">Plan the transfer and see the fee first</Title><p className="lead">Pick a route and an amount. You see what each membership pays, at the published rates.</p></div>
    <div className="calc"><BorderTrail className="bg-[#4aa8ee]" size={110} transition={{ repeat: Infinity, duration: 9, ease: "linear" }} />
      <div className="ask"><fieldset><legend>What are you doing?</legend>{Object.entries(FEES).map(([k, v]) => <label key={k} className="pill"><input type="radio" name="act" value={k} checked={k === act} onChange={() => setAct(k)} /><span>{v.label}</span></label>)}</fieldset>
        <label htmlFor="amt">Amount in US dollars<input id="amt" inputMode="decimal" autoComplete="off" value={amt} onChange={(e) => setAmt(e.target.value)} /></label><p id="msg" role="status">{bad}</p></div>
      <div className="res"><div className="route" role="img" aria-label={`Route: ${f.via.join(" to ")}`}>{f.via.map((x, i) => <div key={act + i}>{i > 0 && <em><u /></em>}<span>{x}</span></div>)}</div><ul className="out">{COLS.map((t, i) => <li key={t}>{t}<i style={{ width: `${bad ? 0 : (fee[i] / top) * 100}%` }} />{bad ? <b /> : <Money cents={fee[i]} />}</li>)}</ul></div></div>
    <button className="more" aria-expanded={all} aria-controls="table" onClick={() => setAll(!all)}>{all ? "Hide the full fee schedule" : "See the full fee schedule"}<i /></button>
    <motion.div id="table" className="fold" initial={false} animate={{ height: all ? "auto" : 0, opacity: all ? 1 : 0, visibility: all ? "visible" : "hidden" }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }} onAnimationComplete={() => lenis?.resize()}><div className="scroll" tabIndex={0} role="region" aria-label="Full fee schedule"><table><caption>Full fee schedule</caption>
      <thead><tr><th scope="col">One-time activation</th>{COLS.map((c) => <th scope="col" key={c}>{c}<small>{PRICE[c as keyof typeof PRICE]}</small></th>)}</tr></thead>
      <tbody>{ROWS.map(([h, ...c]) => <tr key={h}><th scope="row">{h}</th>{c.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div>
    <p className="note">Activation is paid in USDT. Percentage fees apply to the transaction value, and where a minimum is shown, the greater of the two applies. Features vary by membership and country. Fees can change with notice.</p></motion.div>
  </div></section>;
}

let lenis: Lenis | null = null;
/** Where a section starts, clear of the menu bar. No section means the top. */
const spot = (hash: string) => { const e = /^#[\w-]+$/.test(hash) ? document.querySelector(hash) : null; return e ? e.getBoundingClientRect().top + scrollY - 72 : 0; };
const glide = (y: number) => (lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y }));
const STEPS = [["Get an invitation", "TMX accounts open by referral. Use the code from the member who invited you."], ["Choose a membership", "Core, Signature, Gold or Black. Most applications are reviewed in 1 to 3 business days."], ["Fund it and spend", "Wire money to your IBAN, load your card and start using it."]];
/** The ending: three lines that light as you scroll, beside the Black card. */
function Open() {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }), [i, setI] = useState(0);
  useEffect(() => p.on("change", (v) => setI(Math.min(2, Math.floor(v * 3)))), [p]);
  const jump = (n: number) => { const e = ref.current!; glide(e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * ((n + 0.5) / 3)); };
  return <section className="open3 dark rel" data-light="75,48,1|55,26,1" id="open" ref={ref}><div className="hold"><Near className="ocv"><Cards mode="macro" at={() => (still ? 1 : Math.min(1, p.get() * 1.15))} /></Near>
    <div className="w"><h2>Open an account in three steps</h2>
      <ol>{STEPS.map(([a, b], n) => { const on = still || n === i; return <li key={a} data-on={on || undefined}><h3><button onClick={() => jump(n)}>{a}</button></h3><motion.div initial={false} animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }} transition={{ duration: still ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }} style={{ overflow: "hidden" }}><p>{b}</p></motion.div></li>; })}</ol>
      <Magnetic intensity={0.25} range={120}><a className="btn white" href={LIVE + "/"}>Start your application</a></Magnetic></div></div></section>;
}
const Home = () => <main id="top"><Hero />
  <Wall />
  <Reel />
  <Desk />
  <Safe><Suspense fallback={<section className="world" id="countries"><div className="hold" /></section>}><World /></Suspense></Safe>
  <Who />
  <Faq />
  <Open /></main>;
const PRODUCTS = [["/accounts", "Accounts", "A global IBAN, eWallet and crypto wallet"], ["/cards", "Cards", "Physical and virtual, four memberships"], ["/crypto", "Crypto to dollars", "USDT and USDC to money you can spend"], ["/otc", "OTC desk", "Large trades at one agreed price"]];
const ICONS = ["account", "card", "convert", "desk"];
const LINKS = [["/business", "Business"], ["/#countries", "Countries"], ["/fees", "Fees"], ["/#questions", "Questions"]];
function App() {
  const [menu, setMenu] = useState(false), [drop, setDrop] = useState(false), [view, show] = useState<{ page: Page }>(() => ({ page: pageOf(location.pathname) })), { page } = view;
  // Every page change, and Back or Forward, lands here once the page's code has arrived.
  const open = async (to: Page) => { try { await load(to); } catch { return location.reload(); } if (pageOf(location.pathname) === to) show({ page: to }); };
  // Remembers how far down each page was, so Back, Forward and refresh return to the same place.
  const saving = useRef(0);
  useEffect(() => {
    const back = () => { clearTimeout(saving.current); forwardOld(); void open(pageOf(location.pathname)); };
    const keep = () => { clearTimeout(saving.current); saving.current = window.setTimeout(() => history.replaceState({ y: scrollY }, ""), 200); };
    addEventListener("popstate", back); addEventListener("scroll", keep, { passive: true });
    return () => { clearTimeout(saving.current); removeEventListener("popstate", back); removeEventListener("scroll", keep); };
  }, []);
  useEffect(() => {
    document.title = PAGES[page].title;
    const saved = history.state?.y;
    const id = requestAnimationFrame(() => { lenis?.resize(); const y = saved ?? spot(location.hash); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); });
    return () => cancelAnimationFrame(id);
  }, [view]);
  useEffect(() => { if (!menu && !drop) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setDrop(false); } }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [menu, drop]);
  const go = (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const h = (e.target as Element).closest?.("a")?.getAttribute("href"); if (!h || !/^[#/]/.test(h)) return;
    e.preventDefault(); setDrop(false);
    const u = new URL(h, location.href), to = pageOf(u.pathname);
    clearTimeout(saving.current);
    history.replaceState({ y: scrollY }, ""); if (u.href !== location.href) history.pushState(null, "", u);
    if (to !== page) void open(to); else glide(spot(u.hash));
  };
  return <div onClick={go}><Scene page={page} />
  <header className="top"><div className="w"><a className="logo" href="/">TMX Global</a>
    <nav aria-label="Main"><div className="pro" onPointerLeave={(e) => e.pointerType === "mouse" && setDrop(false)}><button aria-expanded={drop} aria-controls="products" onPointerEnter={(e) => e.pointerType === "mouse" && setDrop(true)} onClick={(e) => (e.detail === 0 || !matchMedia("(hover: hover)").matches ? setDrop(!drop) : setDrop(true))}>Products<i /></button>
      <div className="mega" id="products" data-on={drop || undefined}><div>{PRODUCTS.map(([h, a, b], i) => <a key={h} href={h} className={`g${i}`}><Icon name={ICONS[i]} /><b>{a}</b><span>{b}</span></a>)}</div></div></div>{LINKS.map(([h, a]) => <a key={h} href={h}>{a}</a>)}</nav>
    <a className="in" href={LIVE + "/"}>Log in</a><a className="btn" href="/#open">Open an account</a>
      <button className="menu" aria-expanded={menu} aria-controls="sheet" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}><i /><i /></button></div>
    {menu && <div className="sheet" id="sheet"><nav aria-label="Menu" onClick={() => setMenu(false)}>{[...PRODUCTS, ...LINKS].map(([h, a]) => <a key={h} href={h}>{a}</a>)}<a href={LIVE + "/"}>Log in</a></nav></div>}<ScrollProgress className="bar" /></header>
  {page === "otc" && extra.Otc ? <extra.Otc key="otc" /> : page === "crypto" && extra.Crypto ? <extra.Crypto key="crypto" /> : page === "business" && extra.Business ? <extra.Business key="business" /> : page === "fees" ? <main key="fees"><Fees /><Join h="Open your account" /></main> : page === "accounts" ? <AccountsPage key="accounts" /> : page === "cards" ? <CardsPage key="cards" fan={<Cards mode="fan" at={() => Math.min(1, scrollY / innerHeight)} />} /> : <Home key="home" />}
  <footer className="foot">
    <div className="w"><div className="cols"><div><span className="logo">TMX Global</span><address>150 E B St Lbby #1810, SMB#89874<br />Casper, WY 82601<br /><a href="mailto:info@tmxglobal.io">info@tmxglobal.io</a></address></div>
      <ul>{[...PRODUCTS, ...LINKS].map(([h, a]) => <li key={h}><a href={h}>{a}</a></li>)}</ul>
      <ul>{[["Terms", "terms-conditions"], ["Privacy", "privacy-policy"], ["AML policy", "aml-policy"], ["KYC policy", "kyc-policy"]].map(([a, b]) => <li key={b}><a href={`${LIVE}/${b}`}>{a}</a></li>)}</ul>
      <ul>{[["Risk disclosure", "risk-disclosure"], ["Regulatory information", "regulatory-info"], ["Complaints", "complaints"], ["Affiliates", ""]].map(([a, b]) => <li key={a}><a href={`${LIVE}/${b}`}>{a}</a></li>)}</ul></div>
      <p className="legal">Digital assets can lose value. Read the risk disclosure before you convert or hold them. © 2026 TMX Global.</p></div></footer>
</div>;
}
cursor();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
forwardOld(); history.scrollRestoration = "manual";
const font = Promise.race([document.fonts.load("400 40px 'Geist'"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
Promise.all([font, load(pageOf(location.pathname))]).then(() => createRoot(document.getElementById("root")!).render(<App />));
