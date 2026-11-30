// Kontrola výstupu dist/: SEO značky, odkazy, JSON-LD, sitemap, robots, přesměrování.
// Spuštění: NOINDEX=0 node build.mjs && node scripts/qa.mjs
import fs from "node:fs";
import path from "node:path";

const DIST = "dist";
const SITE = "https://www.archivisual.cz";
const errors = [], warns = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warns.push(`${f}: ${m}`);

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(DIST);
const html = files.filter(f => f.endsWith(".html"));
const exists = new Set(files.map(f => "/" + path.relative(DIST, f).replace(/\\/g, "/")));
const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
const redirects = new Map((vercel.redirects || []).map(r => [r.source, r.destination]));

const urlOf = f => { let u = "/" + path.relative(DIST, f).replace(/\.html$/, ""); if (u === "/index") u = "/"; return u; };
const resolves = p => {
  p = decodeURI(p.split("#")[0].split("?")[0]);
  if (p === "" || p === "/") return true;
  if (exists.has(p) || exists.has(p + ".html") || exists.has(p.replace(/\/$/, "") + ".html") || exists.has(p + "/index.html")) return true;
  return redirects.has(p) ? "redirect" : false;
};

const titles = new Map(), descs = new Map();
const ext = new Set();
let imgs = 0, pages = 0;
for (const f of html) {
  const s = fs.readFileSync(f, "utf8");
  const u = urlOf(f);
  const is404 = u === "/404";
  const isTool = /^\/_/.test(u) || /^\/google[0-9a-f]+$/.test(u);
  if (isTool) { warn(u, "pomocná stránka v dist"); continue; }
  pages++;
  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const canon = (s.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (!/<html lang="cs"/.test(s)) err(u, "chybí lang=cs");
  if (!title) err(u, "chybí title"); else {
    const t = title.replace(/&amp;/g, "&");
    if (t.length < 30 || t.length > 65) warn(u, `title ${t.length} znaků: ${t}`);
    titles.set(t, [...(titles.get(t) || []), u]);
  }
  if (!desc) err(u, "chybí description"); else {
    const d = desc.replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    if (d.length < 110 || d.length > 165) warn(u, `description ${d.length} znaků`);
    descs.set(d, [...(descs.get(d) || []), u]);
  }
  if (!is404) {
    if (!canon) err(u, "chybí canonical");
    else if (canon !== SITE + (u === "/" ? "/" : u) && canon !== SITE + u) err(u, `canonical ${canon}`);
  }
  if (h1 !== 1) err(u, `H1: ${h1}`);
  for (const p of ["og:title", "og:description", "og:image", "og:url"]) if (!s.includes(`property="${p}"`)) err(u, `chybí ${p}`);
  const ogi = (s.match(/property="og:image" content="([^"]*)"/) || [])[1];
  if (ogi && !ogi.startsWith(SITE)) err(u, `og:image není absolutní na doménu: ${ogi}`);
  if (/noindex/.test(s) && !is404 && u !== "/dekujeme") err(u, "noindex");
  if (/vercel\.app|localhost|\bDOPLNIT\b|\bTODO\b|lorem ipsum/.test(s)) err(u, "zakázaný řetězec: " + s.match(/vercel\.app|localhost|\bDOPLNIT\b|\bTODO\b|lorem ipsum/)[0]);
  // obrázky
  for (const m of s.matchAll(/<img\b[^>]*>/g)) {
    imgs++;
    const tag = m[0];
    if (!/\salt(?=[\s=>\/])/i.test(tag)) err(u, "img bez alt: " + tag.slice(0, 90));
    if (!/\swidth=/.test(tag) || !/\sheight=/.test(tag)) { if (!/lb-img|data-lb/.test(tag) && !/src=""/.test(tag)) warn(u, "img bez width/height: " + tag.slice(0, 90)); }
  }
  // odkazy
  for (const m of s.matchAll(/\s(?:href|src|poster|data-src|data-full)="([^"]+)"/g)) {
    const h = m[1];
    if (/^(mailto:|tel:|#|data:|javascript:)/.test(h)) continue;
    if (/^https?:\/\//.test(h)) { if (!h.startsWith(SITE)) ext.add(h); continue; }
    if (!h.startsWith("/") || h.startsWith("/_vercel/")) continue;
    const r = resolves(h);
    if (r === false) err(u, "nefunkční odkaz " + h);
    else if (r === "redirect" && !/^\/(cenik)/.test(h)) warn(u, "odkaz vede přes přesměrování " + h);
    const hash = h.split("#")[1];
    if (hash && (h.startsWith("/#") || h.startsWith(u + "#"))) {
      const target = h.startsWith("/#") ? fs.readFileSync(path.join(DIST, "index.html"), "utf8") : s;
      if (!new RegExp(`id="${hash}"`).test(target)) err(u, "chybí kotva " + h);
    }
  }
  // JSON-LD
  const lds = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!lds.length && !is404) warn(u, "bez JSON-LD");
  for (const l of lds) { try { const j = JSON.parse(l[1]); const g = j["@graph"] || [j]; for (const n of g) if (n["@type"] === "BlogPosting") { for (const k of ["headline", "dateModified", "author", "image"]) if (!n[k]) err(u, "BlogPosting bez " + k); if (!n.datePublished) warn(u, "BlogPosting bez datePublished (původní datum neznámé)"); } } catch (e) { err(u, "JSON-LD nejde parsovat"); } }
}
for (const [t, us] of titles) if (us.length > 1) err(us.join(", "), "duplicitní title: " + t);
for (const [d, us] of descs) if (us.length > 1) err(us.join(", "), "duplicitní description");

// sitemap
const sm = fs.existsSync(`${DIST}/sitemap.xml`) ? fs.readFileSync(`${DIST}/sitemap.xml`, "utf8") : "";
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const l of smUrls) { const p = l.replace(SITE, "") || "/"; if (resolves(p) !== true) err("sitemap", "neexistující nebo přesměrovaná URL " + l); }
const pageUrls = html.map(urlOf).filter(u => u !== "/404" && !/^\/(_|google)/.test(u) && u !== "/dekujeme");
for (const u of pageUrls) if (!smUrls.includes(SITE + (u === "/" ? "/" : u)) && !smUrls.includes(SITE + u)) warn("sitemap", "chybí " + u);
// robots
const rb = fs.readFileSync(`${DIST}/robots.txt`, "utf8");
if (/Disallow: \/\s*$/m.test(rb)) err("robots.txt", "zakazuje vše (NOINDEX)");
if (!/Sitemap:/.test(rb)) err("robots.txt", "bez sitemapy");
// přesměrování: cíle existují, žádné řetězy, nic na úvod
for (const [src, dst] of redirects) {
  if (/:|\*|\(/.test(src)) continue;
  const d = dst.split("#")[0];
  if (/^https?:/.test(d)) continue;
  if (d === "/" ) warn("vercel.json", `přesměrování na úvod: ${src}`);
  else if (redirects.has(d)) err("vercel.json", `řetěz ${src} → ${d} → ${redirects.get(d)}`);
  else if (resolves(d) !== true) err("vercel.json", `cíl neexistuje ${src} → ${d}`);
  if (resolves(src) === true && !exists.has(src)) warn("vercel.json", `zdroj existuje jako stránka ${src}`);
}

console.log(`Stránek: ${pages}, obrázků: ${imgs}, v sitemapě: ${smUrls.length}, přesměrování: ${redirects.size}, externích odkazů: ${ext.size}`);
console.log(`\nCHYBY (${errors.length}):\n` + errors.join("\n"));
console.log(`\nUPOZORNĚNÍ (${warns.length}):\n` + warns.join("\n"));
fs.writeFileSync("/tmp/ext-links.txt", [...ext].sort().join("\n"));
process.exitCode = errors.length ? 1 : 0;
