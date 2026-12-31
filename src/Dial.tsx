// The Accounts opening: a vault dial of fine metal rings turning slowly behind the headline, engraved with what the account holds.
const TAU = Math.PI * 2, P = (r: number, t: number) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
const ticks = (n: number, a: number, b: number, skip = 0) => Array.from({ length: n }, (_, i) => (skip && i % skip === 0 ? "" : `M${P(a, (i / n) * TAU)}L${P(b, (i / n) * TAU)}`)).join("");
const ringOf = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0`, WORDS = "DOLLARS   EUROS   USDT   USDC   IBAN   SWIFT   ";
export default function Dial() {
  return <div className="dial" aria-hidden="true"><svg viewBox="-800 -800 1600 1600"><defs><path id="dw" d={ringOf(622)} /><radialGradient id="dg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="800"><stop offset=".6" stopColor="#0c2a48" /><stop offset=".8" stopColor="#12395f" /><stop offset="1" stopColor="#0a1c30" /></radialGradient></defs>
    <g fill="none"><circle r="726" stroke="url(#dg)" strokeWidth="96" /><circle r="630" stroke="#0a1d33" strokeWidth="84" /><circle r="540" stroke="url(#dg)" strokeWidth="80" />{[776, 674, 586, 582, 500, 496].map((r) => <circle key={r} r={r} stroke="#cfe6fa" strokeOpacity=".75" strokeWidth="1.4" />)}</g>
    <g className="d1" fill="none" stroke="#dcebf8"><path d={ticks(360, 752, 770, 10)} strokeWidth="1.3" strokeOpacity=".7" /><path d={ticks(36, 728, 770)} strokeWidth="3" /></g>
    <g className="d2"><text fill="#e8f2fb" fontSize="27" fontWeight="500" letterSpacing="7"><textPath href="#dw" textLength={TAU * 622 - 6}>{WORDS.repeat(3)}</textPath></text></g>
    <g className="d3" fill="none"><path d={ticks(240, 508, 572)} stroke="#a9cdec" strokeWidth="3.4" strokeOpacity=".38" /></g></svg><i /></div>;
}
