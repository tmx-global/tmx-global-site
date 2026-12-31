// One hand-drawn icon family: a single line weight, one solid point of light in each. The line draws itself on arrival and on hover.
const P: Record<string, [string[], [number, number]]> = {
  account: [["M4 26h24", "M6 13L16 6l10 7H6z", "M9 13v10M16 13v10M23 13v10"], [16, 10.2]],
  card: [["M4 9.5A2.5 2.5 0 016.500 7h19A2.500 2.500 0 0128 9.500v13a2.500 2.500 0 01-2.500 2.500h-19A2.500 2.500 0 014 22.500z", "M4 13h24", "M8 20h6"], [23, 20]],
  convert: [["M5 12h18l-5-5", "M27 20H9l5 5"], [27, 12]],
  desk: [["M16 5v22", "M6 10h20", "M6 10l-3 8a4 4 0 007 0L6 10zM26 10l-3 8a4 4 0 007 0l-4-8", "M11 27h10"], [16, 10]],
  phone: [["M10 4h12a2 2 0 012 2v20a2 2 0 01-2 2H10a2 2 0 01-2-2V6a2 2 0 012-2z", "M13 12c2-1.500 4-1.500 6 0M11.500 9.500c3-2.300 6-2.300 9 0"], [16, 24]],
  cash: [["M4 9h24v14H4z", "M16 12.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z", "M8 13v6M24 13v6"], [16, 16]],
  metal: [["M16 4l11 7-11 17L5 11z", "M5 11h22", "M16 4l-4 7 4 17 4-17z"], [16, 11]],
  person: [["M16 5a5.500 5.500 0 100 11 5.500 5.500 0 000-11z", "M5 28c1-6 5.500-9 11-9s10 3 11 9"], [23, 9]],
  globe: [["M16 4a12 12 0 100 24 12 12 0 000-24z", "M4 16h24", "M16 4c-7 7-7 17 0 24M16 4c7 7 7 17 0 24"], [23, 9.500]],
  split: [["M4 16h7c6 0 5-9 11-9h6", "M11 16c6 0 5 9 11 9h6", "M11 16h17"], [6, 16]],
  store: [["M5 13v14h22V13", "M3 13l3-8h20l3 8z", "M13 27v-8h6v8"], [16, 9]],
};
export const Icon = ({ name }: { name: keyof typeof P | string }) => { const [d, [x, y]] = P[name]; return <svg className="ico" viewBox="0 0 32 32" aria-hidden="true">{d.map((q, i) => <path key={q} d={q} pathLength={1} style={{ transitionDelay: `${i * 0.12}s`, animationDelay: `${i * 0.1}s` }} />)}<circle cx={x} cy={y} r="1.9" /></svg>; };
