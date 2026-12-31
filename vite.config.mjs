import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tw from "@tailwindcss/vite";
import path from "node:path";
import pages from "./src/pages.json" with { type: "json" };

// The address used in share previews. Vercel fills in the main domain, so a custom domain needs no change here.
const SITE = "https://" + (process.env.VERCEL_PROJECT_PRODUCTION_URL || "tmx-global-site.vercel.app");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const head = (name) => {
  const p = pages[name], t = esc(p.title), d = esc(p.text), url = SITE + p.path, img = `${SITE}/share/${name}.jpg`;
  return `<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="TMX Global"><meta property="og:url" content="${url}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t}">
<meta name="twitter:card" content="summary_large_image">${p.photo ? `\n<link rel="preload" as="image" href="/${p.photo}.webp" fetchpriority="high">` : ""}`;
};
/** Writes one HTML file per page, each with its own title, description and share image. */
const eachPage = () => ({
  name: "each-page", enforce: "post",
  transformIndexHtml: { order: "pre", handler: (html, ctx) => (ctx.server ? html.replace("<!--page-->", head("home")) : html) },
  generateBundle: { order: "post", handler(_, bundle) {
    const html = String(bundle["index.html"].source), own = (name) => Object.values(bundle).find((f) => f.type === "chunk" && f.facadeModuleId?.endsWith(`/src/${name[0].toUpperCase()}${name.slice(1)}.tsx`));
    for (const name of Object.keys(pages)) {
      const code = own(name), extra = code ? `\n<link rel="modulepreload" href="/${code.fileName}">` : "", source = html.replace("<!--page-->", head(name) + extra);
      if (name === "home") { bundle["index.html"].source = source; this.emitFile({ type: "asset", fileName: "404.html", source }); }
      else this.emitFile({ type: "asset", fileName: `${name}.html`, source });
    }
  } },
});
export default defineConfig({ plugins: [react(), tw(), eachPage()], resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } } });
