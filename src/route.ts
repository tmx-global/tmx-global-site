// Real addresses for each page, and the old "#" addresses that still point to them.
import pages from "./pages.json";
export type Page = keyof typeof pages;
export const PAGES = pages;
const OLD: Record<string, string> = { "#otc": "/otc", "#why": "/otc#why", "#process": "/otc#process", "#accounts": "/accounts", "#fiat": "/crypto", "#features": "/accounts#features", "#card-range": "/cards", "#compare": "/cards#compare", "#fees": "/fees", "#home": "/" };
export const pageOf = (path: string): Page => { const s = path.replace(/(\.html)?\/*$/, "").slice(1).toLowerCase(); return Object.hasOwn(pages, s) ? (s as Page) : "home"; };
/** Tidies the address: old "#" links, capitals such as /OTC, and unknown addresses, which show the home page. */
export const forwardOld = () => { const page = pageOf(location.pathname), to = (page === "home" && OLD[location.hash.toLowerCase()]) || (location.pathname !== pages[page].path && pages[page].path + location.search + location.hash); if (to) history.replaceState(history.state, "", to); };
/** Page code that is fetched only when someone goes there. */
export const extra: { Otc?: typeof import("./Otc").default; Crypto?: typeof import("./Crypto").default; Business?: typeof import("./Business").default } = {};
export const load = async (p: Page) => { if (p === "otc") extra.Otc ??= (await import("./Otc")).default; if (p === "crypto") extra.Crypto ??= (await import("./Crypto")).default; if (p === "business") extra.Business ??= (await import("./Business")).default; };
