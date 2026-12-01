// Sestavení webu Archivisual: node build.mjs  → složka dist/
// Na Vercelu si skript stáhne fotky ze současného úložiště (becdn) a uloží je k webu.
import fs from "node:fs/promises";
import path from "node:path";
import { SITE, CATS, WORK, MAIN, HOME_N, EXTRA, HERO, COVERS, VIDEOS, SERVICES, CLIENTS, TESTIMONIALS, PROJECT_PAGES, PROJECT_LINKS } from "./src/data.mjs";
import { readFileSync, existsSync } from "node:fs";
import { OLD_POSTS } from "./src/posts-old.mjs";
import { NEW_POSTS } from "./src/posts-new.mjs";
import { DEV_POSTS } from "./src/posts-dev.mjs";
import { STUDIES } from "./src/studies.mjs";

const OUT = "dist";
const NOINDEX = process.env.NOINDEX !== "0"; // do spuštění ostrého webu zakázat indexování
const HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : SITE.url;

const POSTS = [...DEV_POSTS, ...NEW_POSTS, ...OLD_POSTS];
{ const seen = new Map(); for (const p of POSTS) { if (seen.has(p.img)) throw new Error(`Stejný úvodní obrázek u článků ${seen.get(p.img)} a ${p.slug} – použij jinou vizualizaci`); seen.set(p.img, p.slug); } }
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const WHITE = process.env.THEME === "white" || process.env.VERCEL_GIT_COMMIT_REF === "varianta-bila"; // srovnávací varianta s bílým pozadím
const LOGO = (() => { const t = readFileSync("static/img/logo.svg", "utf8"); const P = [...t.matchAll(/<path data-g="(\w)" d="([^"]+)"\/>/g)]; const c = t.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/);
  return { vb: t.match(/viewBox="([^"]+)"/)[1], d: P.map(m => m[2]).join(""), parts: P, dot: c ? { cx: c[1], cy: c[2], r: c[3] } : null }; })();
let ci = 0;
const logoSvg = (cls = "") => { ci = 0; return `<svg class="wm ${cls}" viewBox="${LOGO.vb}" role="img" aria-label="Archivisual">${LOGO.parts.map(([, g, d]) => `<path class="${g}${g === "c" ? " c" + (++ci) : ""}" fill="currentColor" d="${d}"/>`).join("")}${LOGO.dot ? `<circle class="dot" cx="${LOGO.dot.cx}" cy="${LOGO.dot.cy}" r="${LOGO.dot.r}" fill="#C98A2E"/>` : ""}</svg>`; };

let sharp = null;
try { sharp = (await import("sharp")).default; } catch { console.warn("sharp není k dispozici – fotky se nezpracují"); }

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// česká typografie: nezlomitelná mezera po jednopísmenných předložkách a spojkách
const nb = s => String(s).replace(/(^|[\s(„>])([kvszouaiKVSZOUAI])\s+/g, "$1$2 ");
const write = async (p, c) => { const f = path.join(OUT, p); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, c); };
const meta = w => [w.k, w.y].filter(Boolean).join(", ");
const dims = {};

/* ---------- fotky ----------
   Každá fotka: WebP 800 / 1200 / 2400 px + JPG 1200 px jako záloha pro staré prohlížeče. */
const W_SIZES = [800, 1200, 2400];
async function variants(buf, base) {
  if (!sharp) { await write(base + ".jpg", buf); return; }
  const img = sharp(buf).rotate();
  for (const w of W_SIZES) await write(`${base}-${w}.webp`, await img.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer());
  await write(base + ".jpg", await img.clone().resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer());
}
async function fetchVariants(url, base) {
  try { await fs.access(path.join(OUT, base + ".jpg")); return; } catch {}
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 archivisual-build" }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(r.status);
    await variants(Buffer.from(await r.arrayBuffer()), base);
  } catch (e) { console.warn("Nestaženo:", url, e.message); }
}
async function measure(file) {
  if (!sharp) return;
  try { const m = await sharp(path.join(OUT, file)).metadata(); dims[file] = [m.width, m.height]; } catch {}
}
async function pool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }

const wBase = w => `img/p/${w.file}`;
const CDN_RE = /https:\/\/cloud-1de12d\.becdn\.net\/media\//;
const pUrl = p => `/projekty/${p.slug}`;
const thumb = w => `/${wBase(w)}.jpg`;
const full = w => `/${wBase(w)}-2400.webp`;
const sBase = f => `img/studie/${f.replace(/\.jpg$/, "")}`;
// obrázek článku může být i vizualizace z galerie: img: "work:<začátek názvu souboru>"
const workPick = pre => { const w = WORK.find(x => x.f.startsWith(pre)); if (!w) throw new Error("Chybí vizualizace " + pre); return w; };
const blogBase = p => p.img.startsWith("work:") ? wBase(workPick(p.img.slice(5))) : p.img.startsWith("/img/studie/") ? sBase(p.img.split("/").pop()) : `img/blog/${p.slug}`;
// v textu článku: {{FOTO:soubor|popisek}} nebo {{FOTO:soubor1|popisek1;;soubor2|popisek2}} = obrázky z galerie
// {{VIDEO:id}} = video z VIDEOS (static/video/<id>.mp4)
const artFigs = html => html.replace(/\{\{VIDEO:([^}]+)\}\}/g, (_, id) => { const v = VIDEOS.find(x => x.id === id.trim()); if (!v) throw new Error("Neznámé video v článku: " + id); return `<div class="vids art-vid">${videoFig(v)}</div>`; }).replace(/\{\{FOTO:([^}]+)\}\}/g, (_, spec) => { const it = spec.split(";;").map(x => x.split("|")); return `<div class="art-figs n${it.length}">${it.map(([f, c]) => { const w = workPick(f.trim()); return `<figure>${pic(wBase(w), (c || w.t).trim(), { sizes: it.length > 1 ? "(max-width:700px) 100vw, 40vw" : "(max-width:900px) 100vw, 860px" })}<figcaption>${esc((c || w.t).trim())}</figcaption></figure>`; }).join("")}</div>`; });
const blogImg = p => `/${blogBase(p)}.jpg`;
// <picture> s WebP ve více velikostech; base = cesta bez přípony
const pic = (base, alt, { sizes = "100vw", lazy = true, cls = "", extra = "" } = {}) =>
  `<picture><source type="image/webp" srcset="${W_SIZES.map(w => `/${base}-${w}.webp ${w}w`).join(", ")}" sizes="${sizes}"><img src="/${base}.jpg"${wh(base + ".jpg")} alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${cls ? ` class="${cls}"` : ""}${extra}></picture>`;

async function images() {
  await fs.cp("static", OUT, { recursive: true });
  await pool(WORK, 4, async w => { try { await fs.access(path.join(OUT, wBase(w) + ".jpg")); } catch { await variants(await fs.readFile(`photos/${w.f}.webp`), wBase(w)); } });
  const jobs = [];
  for (const p of POSTS) if (!p.img.startsWith("/") && !p.img.startsWith("work:")) jobs.push([p.img.replace(CDN_RE, m => m + "iW=2400&iH=any/"), blogBase(p)]);
  await pool(jobs, 6, ([u, b]) => fetchVariants(u, b));
  for (const w of WORK) await measure(wBase(w) + ".jpg");
  // fotky studií (originály ve static/img/studie)
  for (const f of await fs.readdir("static/img/studie")) if (f.endsWith(".jpg")) { await variants(await fs.readFile("static/img/studie/" + f), sBase(f)); await measure(sBase(f) + ".jpg"); }
  for (const p of POSTS) await measure(blogBase(p) + ".jpg");
  if (sharp) { try { await write("favicon.png", await sharp(path.join(OUT, "favicon.svg"), { density: 300 }).resize(64, 64).png().toBuffer()); await write("apple-touch-icon.png", await sharp(path.join(OUT, "favicon.svg"), { density: 300 }).resize(180, 180).png().toBuffer()); } catch (e) { console.warn("Favicon:", e.message); } }
}
const wh = f => dims[f] ? ` width="${dims[f][0]}" height="${dims[f][1]}"` : "";

/* ---------- strukturovaná data ---------- */
const ORG = {
  "@type": "ProfessionalService", "@id": SITE.url + "/#studio", name: "Archivisual", url: SITE.url,
  description: "Pražské studio architektonických 3D vizualizací, animací, leteckých záběrů a virtuálních prohlídek pro developery a architekty.",
  foundingDate: String(SITE.since), email: SITE.email, telephone: SITE.phones.map(p => p.tel),
  address: { "@type": "PostalAddress", streetAddress: SITE.address.street, postalCode: SITE.address.zip.replace(" ", ""), addressLocality: "Praha 8", addressCountry: "CZ" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.address.lat, longitude: SITE.address.lng },
  areaServed: [{ "@type": "Country", name: "Česko" }], sameAs: [SITE.google.url, ...SITE.social.map(s => s[1])],
  employee: SITE.team.map(t => ({ "@type": "Person", name: t.name, jobTitle: t.role, email: t.email })),
};
const ld = (...nodes) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [ORG, ...nodes] })}</script>`;
const crumbsLd = items => ({ "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE.url + u })) });

/* ---------- šablona ---------- */
const SVC_IDS = ["svc-exterier", "svc-interier", "svc-video", "svc-letecke", "svc-prohlidky", "svc-staging", "svc-produkty", "svc-souteze"];
const SVC_MENU = [["svc-exterier", "Exteriéry"], ["svc-interier", "Interiéry"], ["svc-video", "Video a animace"], ["svc-prohlidky", "Virtuální prohlídky"], ["svc-produkty", "Produktové vizualizace"]];
const NAV = [["/portfolio", "Portfolio"], ["/#sluzby", "Služby"], ["/o-nas", "O nás"], ["/blog-archivisual", "Blog"]];
const CTA = "Poptat vizualizaci";
async function page({ path: p, title, desc, body, schema = "", image = "/img/og.jpg", home = false, cur = "", dark = false, noindex = false }) {
  // titulek nejvýš ~62 znaků (jinak bez přípony značky), popis nejvýš 158 znaků (zkrátit na konci věty nebo slova)
  if (title.length > 62 && title.endsWith(" | Archivisual")) title = title.slice(0, -14);
  if (desc.length > 158) { const cut = desc.slice(0, 157); const dot = cut.lastIndexOf(". "); desc = dot > 100 ? cut.slice(0, dot + 1) : cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–-]$/, "") + "…"; }
  const canonical = SITE.url + (p === "/" ? "/" : p);
  return `<!doctype html>
<html lang="cs"${WHITE ? ' data-theme="light" data-variant="white"' : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${NOINDEX || noindex ? '<meta name="robots" content="noindex, follow">' : ""}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${SITE.url}${image}"><meta property="og:locale" content="cs_CZ"><meta name="twitter:card" content="summary_large_image">
<script defer src="/_vercel/insights/script.js"></script>
${SITE.ga4 ? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var c=null;try{c=localStorage.getItem("av-consent")}catch(e){}gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:c==="all"?"granted":"denied",wait_for_update:500});gtag("js",new Date());gtag("config","${SITE.ga4}");</script><script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.ga4}"></script>` : ""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.png" sizes="64x64"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${BUILD_DATE}">
${schema}
</head>
<body${dark ? ' class="over-dark"' : ""}>
<a class="skip" href="#obsah">Přeskočit na obsah</a>
${home ? '<div class="pre" id="pre" aria-hidden="true"><span>Vizualizace od roku ' + SITE.since + '</span><b id="preN">000</b></div>' : ""}
<div class="cur" id="cur" aria-hidden="true"><em>Zobrazit</em></div>
<header class="top wrap" id="top">
  <a class="logo" href="/" aria-label="Archivisual – úvod">${logoSvg()}</a>
  <nav class="hnav" aria-label="Hlavní">
    ${NAV.map(([u, l]) => u === "/#sluzby" ? `<div class="dd"><a class="hl" href="${u}" aria-haspopup="true">${l}<svg class="dd-i" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a><div class="dd-p" role="menu">${SVC_MENU.map(([id, t]) => `<a role="menuitem" href="/#${id}">${t}</a>`).join("")}</div></div>` : `<a class="hl" href="${u}"${cur === u ? ' aria-current="page"' : ""}>${l}</a>`).join("")}
    <a class="hl" href="#kontakt">${CTA}</a>
    <button class="btn-menu" id="menuBtn" aria-expanded="false" aria-controls="menu">Menu</button>
  </nav>
</header>
<div class="menu wrap" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
  <div class="mtop">${logoSvg()}<button class="btn-menu" id="menuClose">Zavřít</button></div>
  <nav>
    <a href="/">Úvod</a>
    <a href="/portfolio">Portfolio <small>${MAIN.length}</small></a>
    <a href="/#sluzby">Služby</a>
    <div class="msub">${SVC_MENU.map(([id, t]) => `<a href="/#${id}">${t}</a>`).join("")}</div>
    <a href="/blog-archivisual">Blog <small>${POSTS.length}</small></a>
    <a href="/kontakt">Kontakt</a>
  </nav>
  <div class="foot"><span>${SITE.email}</span>${SITE.phones.map(x => `<span>${x.label}</span>`).join("")}${SITE.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</div>
</div>
<main id="obsah">
${body}
${contact()}
</main>
<footer class="site wrap">
  <div class="f-brand"><a href="/" class="logo" aria-label="Archivisual – úvod">${logoSvg()}</a><p>3D vizualizace od roku ${SITE.since}</p></div>
  <div class="f-legal">${SITE.company ? `<p>Provozovatelé:<br>${SITE.company.map(c => `${esc(c.name)}, IČO ${esc(c.ico)}, ${esc(c.seat)}`).join("<br>")}</p>` : ""}<p>Ateliér: ${SITE.address.street}, ${SITE.address.zip} ${SITE.address.city}<br>${SITE.email}</p></div>
  <nav aria-label="Patička"><a href="/portfolio">Portfolio</a><a href="/o-nas">O nás</a><a href="/blog-archivisual">Blog</a><a href="/kontakt">Kontakt</a><a href="/ochrana-osobnich-udaju">Ochrana osobních údajů</a>${SITE.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</nav>
  <p class="f-copy">© ${new Date().getFullYear()} Archivisual</p>
</footer>
<div class="peek" id="peek" aria-hidden="true"></div>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Detail vizualizace">
  <div class="bar"><span id="lbT" class="lbt"></span><span id="lbN"></span><a id="lbP2" class="lb-proj" hidden>Celý projekt</a><button id="lbX">Zavřít</button></div>
  <figure id="lbFig"></figure>
  <div class="nav"><button id="lbP">Předchozí</button><span id="lbM"></span><button id="lbNx">Další</button></div>
</div>
<script src="/assets/site.js?v=${BUILD_DATE}" defer></script>
${SITE.ga4 ? `<div class="cc" id="cc" role="dialog" aria-label="Souhlas s cookies" hidden><p>${nb("Rádi bychom měřili návštěvnost přes Google Analytics, abychom web zlepšovali. Souhlasíte s analytickými cookies?")} <a href="/ochrana-osobnich-udaju#cookies">Podrobnosti</a></p><div><button type="button" class="btn" data-cc="none">Odmítnout</button><button type="button" class="btn solid" data-cc="all">Přijmout</button></div></div><script>(function(){var b=document.getElementById("cc"),v=null;try{v=localStorage.getItem("av-consent")}catch(e){}if(!v)b.hidden=false;b.addEventListener("click",function(e){var t=e.target.closest("[data-cc]");if(!t)return;var a=t.dataset.cc;try{localStorage.setItem("av-consent",a)}catch(e){}if(a==="all"&&window.gtag)gtag("consent","update",{analytics_storage:"granted"});b.hidden=true});document.querySelectorAll("[data-cc-open]").forEach(function(x){x.addEventListener("click",function(e){e.preventDefault();b.hidden=false})})})();</script>` : ""}
</body>
</html>`;
}

function contact() {
  return `<section class="contact wrap" id="kontakt">
  <h2>Svěřte nám<br>váš projekt</h2>
  <div class="ct-grid">
    <dl>
      <div><dt>E-mail</dt><dd><a href="mailto:${SITE.email}">${SITE.email}</a></dd></div>
      <div><dt>Telefon</dt>${SITE.phones.map(x => `<dd><a href="tel:${x.tel}">${x.label}</a><small>${x.who}</small></dd>`).join("")}</div>
      <div><dt>Studio</dt><dd>${SITE.address.street}<br>${SITE.address.zip} ${SITE.address.city}</dd></div>
      <div><dt>Mapa</dt><dd><a href="${SITE.map}" target="_blank" rel="noopener">Otevřít v Google Mapách</a></dd></div>
    </dl>
    <form id="form" action="/api/poptavka" method="POST">
      <input type="text" name="_hp_web" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="two">
        <div class="fld"><label for="f-name">Jméno a firma</label><input id="f-name" name="Jméno" autocomplete="name" required></div>
        <div class="fld"><label for="f-mail">E-mail</label><input id="f-mail" name="email" type="email" autocomplete="email" required></div>
      </div>
      <div class="two">
        <div class="fld"><label for="f-tel">Telefon (nepovinné)</label><input id="f-tel" name="Telefon" type="tel" autocomplete="tel"></div>
        <div class="fld"><label for="f-type">Co potřebujete</label><select id="f-type" name="Služba">${SERVICES.map(s => `<option>${s[0]}</option>`).join("")}<option>Developerský servis</option><option>Něco jiného</option></select></div>
      </div>
      <div class="fld"><label for="f-msg">Popis projektu, termín, počet pohledů</label><textarea id="f-msg" name="Zpráva" required></textarea></div>
      <div class="fld"><label for="f-file">Podklady (výkresy, model) do 3 MB, větší pošlete odkazem</label><input id="f-file" name="attachment" type="file" multiple></div>
      <button class="btn" type="submit">Odeslat poptávku</button>
      <p class="note" id="formNote">Poptávka přijde na ${SITE.email}. Ozveme se s cenou a termínem.</p>
      <p class="note">${nb("Údaje z formuláře použijeme jen k vyřízení vaší poptávky.")} <a href="/ochrana-osobnich-udaju">Zásady ochrany osobních údajů</a>.</p>
    </form>
  </div>
</section>`;
}

/* ---------- komponenty ---------- */
const card = (w, i, extra, count) => `<figure class="card" tabindex="0" data-c="${w.c}" data-i="${i}"${extra ? ' data-extra="1"' : ""}${w.p.slug ? ` data-p="${pUrl(w.p)}"` : ""} data-full="${full(w)}" data-t="${esc(w.t)}" data-m="${esc([meta(w), CATS[w.c]].filter(Boolean).join(" — "))}">
  <div class="ph">${w.p.slug ? `<div class="acts"><button type="button" class="a-prev">Náhled</button><a href="${pUrl(w.p)}">Celý projekt<span class="sr-only"> ${esc(w.t)}</span></a></div>` : ""}${pic(wBase(w), w.t + " – " + CATS[w.c].toLowerCase() + (w.k ? ", vizualizace pro " + w.k : ", 3D vizualizace") + (w.y ? ", " + w.y : ""), { sizes: WHITE ? "(max-width:700px) 100vw, 34vw" : "(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw", extra: w.pos ? ` style="object-position:${w.pos}"` : "" })}</div>
  <figcaption><span class="ft">${esc(w.t)}</span><span>${esc(meta(w) || CATS[w.c])}${count && w.p.slug ? ` · ${WORK.filter(x => x.p === w.p).length} vizualizací` : ""}</span></figcaption>
</figure>`;
const vcard = ([v, label, href, dur]) => `<figure class="card vcard" data-c="${v.id.startsWith("vgp") ? "ind" : v.id.startsWith("scen") ? "ext" : "int"}"><div class="ph"><div class="acts"><a href="${href}">${label}</a></div><video muted loop playsinline preload="none" poster="/video/${v.id}-mid.webp" data-src="/video/${v.id}.mp4" aria-label="${esc(v.t)}"></video><span class="vbadge" aria-hidden="true">▶ Video</span></div><figcaption><span class="ft">${esc(v.t)}</span><span>Video · ${dur}</span></figcaption></figure>`;
const row = (w, i, extra) => `<div class="row" role="button" tabindex="0" data-c="${w.c}"${extra ? ' data-extra="1"' : ""}${w.p.slug ? ` data-p="${pUrl(w.p)}"` : ""} data-full="${full(w)}" data-thumb="${thumb(w)}" data-t="${esc(w.t)}" data-m="${esc([meta(w), CATS[w.c]].filter(Boolean).join(" — "))}"><span class="n">AV/${String(i + 1).padStart(3, "0")}</span><span class="t">${esc(w.t)}</span><span class="k">${esc(w.k || "—")}</span><span class="muted">${CATS[w.c]}</span><span class="y">${w.y || ""}</span></div>`;
function gallery(items, { more = 0, list = true, heading = "h2", title = "Portfolio", count = false, video = null } = {}) {
  const counts = Object.keys(CATS).map(k => [k, items.filter(([w]) => w.c === k).length]).filter(([, n]) => n);
  return `<div data-gallery>
  <div class="work-head"><${heading}>${title}</${heading}>
    <div class="ctrl">
      <div class="filters" role="group" aria-label="Filtrovat podle typu"><button class="chip" data-f="all" aria-pressed="true">Vše<sup>${items.length}</sup></button>${counts.map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="false">${CATS[k]}<sup>${n}</sup></button>`).join("")}</div>
      ${list ? '<div class="views" role="group" aria-label="Zobrazení"><button class="chip" data-view="grid" aria-pressed="true">Mřížka</button><button class="chip" data-view="list" aria-pressed="false">Seznam</button></div>' : ""}
    </div>
  </div>
  <div class="grid">${items.map(([w, i], k) => card(w, i, more && k >= more, count) + (video && video[k] ? vcard(video[k]) : "")).join("")}</div>
  ${list ? `<div class="list" hidden>${items.map(([w, i], k) => row(w, i, more && k >= more)).join("")}</div>` : ""}
  ${more ? `<div class="more"><button class="btn" type="button">Zobrazit další vizualizace (${items.length - more})</button></div>` : ""}
</div>`;
}
const projCard = (p, n = 0) => { const [w] = p.items.find(([x]) => x.home) || p.items[0]; return `<article class="pcard rv"><div class="ph">${pic(wBase(w), p.t + " – vizualizace", { sizes: "(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw" })}</div><div class="pc-t"><h3><a href="${pUrl(p)}">${esc(p.t)}</a></h3><span>${esc([p.k, p.y].filter(Boolean).join(", "))}</span></div><p>${nb(esc(p.desc.split(". ")[0].replace(/\.$/, "")))}.</p><span class="pc-n">${p.items.length} vizualizací</span></article>`; };
const videoFig = v => `<figure class="vid${v.ar ? " vid-ar" : ""}"${v.ar ? ` style="--ar:${v.ar}"` : ""}><video controls preload="none" playsinline poster="/video/${v.id}.webp" src="/video/${v.id}.mp4" aria-label="${esc(v.t)}"></video><figcaption><span class="ft">${esc(v.t)}</span><span>${esc(v.m)}</span></figcaption></figure>`;
const postCard = p => `<article class="post"><div class="ph">${pic(blogBase(p), p.title, { sizes: "(max-width:700px) 100vw, 33vw" })}</div><span class="tg">${p.tags.join(" · ")}</span><h3><a href="/${p.slug}">${nb(esc(p.title))}</a></h3><p>${nb(esc(p.desc))}</p></article>`;

/* ---------- stránky ---------- */
async function home() {
  const items = MAIN.map(i => [WORK[i], i]);
  const k = STUDIES[0], v = STUDIES[1];
  const body = `
<section class="hero wrap">
  <h1><span>Architektonické</span> <span>3D vizualizace</span> <span class="muted">a animace</span></h1>
  <div class="hero-row">
    <p>${nb(`Tvoříme 3D vizualizace a animace staveb od roku ${SITE.since}. Ukážeme, jak bude stavba vypadat, dřív než se postaví. Pracujeme pro developery, architekty a designéry z ateliéru v pražském Karlíně.`)}</p>
    <div class="hero-cta"><a class="btn solid" href="#kontakt">${CTA}</a><a class="btn" href="/portfolio">Prohlédnout portfolio</a></div>
  </div>
  <p class="facts"><span><b>Od roku ${SITE.since}</b> tvoříme vizualizace</span><span><b>Exteriéry, interiéry</b>, animace a letecké záběry</span><span><b>Praha 8</b> – Karlín</span></p>
  <div class="stage" id="stage" aria-label="Ukázky vizualizací">${HERO.map((i, n) => pic(wBase(WORK[i]), WORK[i].t + (meta(WORK[i]) ? ", " + meta(WORK[i]) : ""), { lazy: !!n, cls: n ? "" : "on", extra: ` data-cap="${esc(WORK[i].t + (meta(WORK[i]) ? " — " + meta(WORK[i]) : ""))}"` })).join("")}</div>
  <div class="stage-cap"><span id="stageCap">${esc(WORK[HERO[0]].t + " — " + meta(WORK[HERO[0]]))}</span><span class="dots" id="stageDots">${HERO.map((_, n) => `<button type="button" aria-label="Snímek ${n + 1}"${n ? "" : ' class="on"'}></button>`).join("")}</span></div>
</section>
<section class="wrap"><div class="intro rv"><h2>Co děláme</h2><p class="big">${nb("Spojujeme architekturu a grafiku. Pomáháme vyprávět příběh projektu světlem, kompozicí a pohledem člověka,")} <em>${nb("který v domě bude jednou žít.")}</em></p></div></section>
<section class="wrap" id="prace" style="padding-top:0">${gallery(COVERS.map(i => [WORK[i], i]), { list: false, title: "Vybrané projekty", count: true, video: { 6: [VIDEOS.find(v => v.id === "vgp-porto-vila-nova-de-gaia"), "Video a animace", "/#svc-video", "79 s"], 14: [VIDEOS.find(v => v.id === "interiery-pro-developery"), "Video a animace", "/#svc-video", "30 s"], 22: [VIDEOS.find(v => v.id === "scenografie-cesky-krumlov"), "Projekt Scénografie", "/projekty/scenografie", "55 s"] } })}<div class="more-projects"><a class="btn" href="/projekty">Všechny projekty (${PROJECT_PAGES.length}) <span aria-hidden="true">→</span></a></div></section>

<section class="wrap" id="studie" style="padding-top:0">
  <p class="sec-h">Případové studie</p>
  <a class="case rv" href="/studie/${k.slug}"><div class="media">${pic(sBase("kosicka-007.jpg"), "Vnitřní dvůr rezidence Košická ve zlaté hodině", { sizes: "(max-width:860px) 100vw, 60vw" })}</div><div><p class="kick">${k.kicker}</p><h3>${k.title}</h3><p>${nb(k.lead)} ${nb("Osm vizualizací se scénami ze života obyvatel.")}</p><span class="btn">Prohlédnout studii</span></div></a>
  <a class="case flip rv" href="/studie/${v.slug}"><div class="media">${pic(sBase("vrsovice-002.jpg"), "Obývací pokoj bytu ve Vršovicích při oslavě narozenin", { sizes: "(max-width:860px) 100vw, 60vw" })}</div><div><p class="kick">${v.kicker}</p><h3>${v.title}</h3><p>${nb("Jeden byt, pět místností a jedenáct vizualizací. Od deštivé neděle po oslavu narozenin.")}</p><span class="btn">Prohlédnout studii</span></div></a>
</section>
<section class="wrap" id="sluzby" style="padding-top:0">
  <div class="two-col rv" style="margin-bottom:clamp(32px,5vw,64px)"><h2>Služby</h2><p class="big" style="font-size:var(--s-l);max-width:40ch">${nb("Od první skici po prodejní kampaň. Každou zakázku stavíme na míru, ať jde o jeden pokoj, nebo celý obytný soubor.")}</p></div>
  <div class="svc">${SERVICES.map((s, i) => `<details id="${SVC_IDS[i]}"${i ? "" : " open"}><summary><h3>${s[0]}</h3><i aria-hidden="true">+</i></summary><div class="body"><span></span><div><p>${nb(s[1])}</p>${s[2].length ? `<p class="svc-links">${s[2].map(([u, l]) => `<a href="${u}">${l}</a>`).join("")}</p>` : ""}${(i === 2 ? `<div class="vids svc-vids">${VIDEOS.map(videoFig).join("")}</div>` : "")}${EXTRA[i] ? `<div class="sgal svc-gal" id="${EXTRA[i].id}">${EXTRA[i].items.map(n => { const w = WORK[n]; return `<figure data-full="${full(w)}" data-t="${esc(w.t)}" data-m="${esc([w.k, w.y, CATS[w.c]].filter(Boolean).join(" — "))}"${w.p.slug ? ` data-p="${pUrl(w.p)}"` : ""}>${pic(wBase(w), w.t + " – " + CATS[w.c].toLowerCase() + (w.k ? ", " + w.k : ""), { sizes: "(max-width:760px) 50vw, 20vw" })}<figcaption>${esc(w.t)}</figcaption></figure>`; }).join("")}</div>` : ""}</div></div></details>`).join("")}</div>
  <div class="dev">
    <div><h3>Developerský servis</h3><p class="muted">${nb("Kromě vizualizací pomáháme s prodejem malých i velkých projektů.")}</p></div>
    <div><h3>Web a SEO</h3><p>${nb("Přehledná prezentace nemovitosti a bytových jednotek. Postaráme se, aby byl web vidět.")}</p></div>
    <div><h3>Marketing</h3><p>${nb("Dostaneme projekt k lidem, kteří hledají bydlení, a přivedeme je k vám.")}</p></div>
    <div><h3>Grafický design</h3><p>${nb("Logo, tiskoviny a katalogy rodinných domů, které podpoří prodej.")}</p></div>
  </div>
</section>
<section class="wrap" id="studio" style="padding-top:0">
  <div class="two-col"><h2>Studio</h2><div>
    <p class="big rv">${nb("Vizualizace tvoříme od roku " + SITE.since + ". Každý z nás umí něco jiného, spojuje nás důraz na kvalitu a na to, co dělá místo místem.")}</p>
    <div class="team">${SITE.team.map(t => `<div><b>${t.name}</b><span class="muted">${t.role}</span><br>${t.email}</div>`).join("")}</div>
  </div></div>
</section>
<section class="wrap" style="padding-top:0">
  <p class="sec-h">Spolupracujeme</p>
  <div class="clients">${CLIENTS.map(([n, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${n}</a>` : `<span>${n}</span>`).join("")}</div>
  <div class="tst">${TESTIMONIALS.map(([q, n, r, src]) => `<figure><blockquote>„${nb(q)}“</blockquote><figcaption>${n}<span>${src === "google" ? `<a href="${SITE.google.url}" target="_blank" rel="noopener">${r}</a>` : r}</span></figcaption></figure>`).join("")}</div>
  <p class="g-rating"><a href="${SITE.google.url}" target="_blank" rel="noopener"><span aria-hidden="true">★</span> ${SITE.google.rating} z 5 na Googlu · ${SITE.google.count} recenze · Přečíst a napsat recenzi <span aria-hidden="true">↗</span></a></p>
</section>
<section class="wrap related" style="padding-block:clamp(64px,8vw,110px)">
  <div class="work-head"><h2 style="font-size:var(--s-xl)">Z blogu</h2><a class="btn" href="/blog-archivisual">Všechny články</a></div>
  <div class="posts">${[...DEV_POSTS, ...NEW_POSTS].slice(0, 3).map(postCard).join("")}</div>
</section>`;
  return page({ path: "/", home: true, image: "/img/og.jpg", title: "Archivisual – architektonické 3D vizualizace, Praha", desc: `Pražské studio 3D vizualizací od roku ${SITE.since}. Exteriérové a interiérové vizualizace, animace, letecké záběry a virtuální prohlídky pro developery a architekty.`, body, schema: ld({ "@type": "WebSite", "@id": SITE.url + "/#web", url: SITE.url + "/", name: "Archivisual", inLanguage: "cs", publisher: { "@id": SITE.url + "/#studio" } }) });
}

async function portfolio() {
  const items = MAIN.map(i => [WORK[i], i]);
  const body = `<section class="wrap" style="padding-top:calc(130px + env(safe-area-inset-top,0px))">
  <nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>Portfolio</span></nav>
  ${gallery(items, { heading: "h1", title: "Portfolio" })}
  <p class="muted" style="margin-top:24px">${nb("Exteriérové a interiérové 3D vizualizace a průmyslové areály z let " + Math.min(...WORK.map(w => w.y).filter(Boolean)) + "–" + Math.max(...WORK.map(w => w.y).filter(Boolean)) + ". Letecké záběry a produktové vizualizace najdete u")} <a href="/#sluzby">služeb</a>, ${nb("celé sady obrázků na stránkách")} <a href="/projekty">projektů</a>.</p>
</section>`;
  return page({ path: "/portfolio", cur: "/portfolio", title: "Galerie 3D vizualizací | Archivisual", desc: `Galerie ${MAIN.length} architektonických 3D vizualizací: exteriéry, interiéry a průmyslové areály. Studio Archivisual, Praha.`, body, schema: ld(crumbsLd([["Úvod", "/"], ["Práce", "/portfolio"]])) });
}

const groups = list => { const out = []; for (const g of list) { if (g[2] === "wide") out.push({ wide: g }); else { const l = out[out.length - 1]; if (l && l.items) l.items.push(g); else out.push({ items: [g] }); } } return out; };
async function study(s) {
  const fig = ([f, c, cls]) => `<figure class="${cls}" data-full="/${sBase(f)}-2400.webp" data-t="${esc(s.title)}" data-m="${esc(c)}">${pic(sBase(f), s.title + ": " + c, { sizes: cls === "wide" ? "100vw" : "(max-width:700px) 100vw, 33vw" })}<figcaption>${esc(c)}</figcaption></figure>`;
  const other = STUDIES.find(x => x !== s);
  const body = `
<section class="study-cover">${pic(sBase(s.cover), s.title + " – úvodní vizualizace", { lazy: false, sizes: "100vw" })}<div class="in wrap"><p class="kick">${s.kicker}</p><h1>${s.title}</h1><p>${nb(s.lead)}</p></div></section>
<div class="wrap"><div class="sfacts">${s.facts.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div></div>
<section class="wrap"><div class="two-col"><h2>O projektu</h2><div><p class="big" style="margin-bottom:28px">${nb(s.intro[0][0])}</p>${s.intro.map(([h, t], i) => `${i ? `<h3 style="font-size:var(--s-l);font-weight:400;margin:28px 0 10px">${h}</h3>` : ""}<p>${nb(t)}</p>`).join("")}</div></div></section>
<section class="wrap" style="padding-top:0"><div class="sgal">${groups(s.gallery).map(g => g.wide ? fig(g.wide) : `<div class="scol">${g.items.map(fig).join("")}</div>`).join("")}</div></section>
<section class="wrap" style="padding-top:0"><blockquote class="bigquote">„${nb(s.quote)}“</blockquote></section>
<section class="wrap" style="padding-top:0"><div class="cols3">${s.approach.map(([h, t]) => `<div><h3>${h}</h3><p>${nb(t)}</p></div>`).join("")}</div>
${s.steps.length ? `<h2 class="sec-h" style="margin-top:clamp(56px,8vw,96px)">Postup</h2><div class="cols3 steps">${s.steps.map(([h, t]) => `<div><h3>${h}</h3><p>${nb(t)}</p></div>`).join("")}</div>` : ""}
${s.closing ? `<p class="big" style="font-size:var(--s-l);margin-top:clamp(48px,7vw,80px);max-width:40ch">${nb(s.closing)}</p>` : ""}
</section>
<section class="wrap related" style="padding-block:clamp(56px,8vw,100px)"><a class="case" href="/studie/${other.slug}"><div class="media">${pic(sBase(other.cover), other.title + " – úvodní vizualizace", { sizes: "(max-width:860px) 100vw, 60vw" })}</div><div><p class="kick">Další studie</p><h3>${other.title}</h3><p>${nb(other.lead)}</p><span class="btn">Prohlédnout studii</span></div></a></section>`;
  const p = "/studie/" + s.slug;
  return page({ path: p, title: `${s.title} – případová studie | Archivisual`, desc: s.desc, body, image: "/" + sBase(s.cover) + ".jpg",
    schema: ld(crumbsLd([["Úvod", "/"], ["Studie", "/#studie"], [s.title, p]]), { "@type": "CreativeWork", name: s.title, description: s.desc, creator: { "@id": SITE.url + "/#studio" }, image: s.gallery.map(g => SITE.url + "/" + sBase(g[0]) + ".jpg") }) });
}

async function blogIndex() {
  const body = `<section class="wrap" style="padding-top:calc(130px + env(safe-area-inset-top,0px))">
  <nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>Blog</span></nav>
  <div class="work-head"><h1>Blog</h1><p class="muted" style="max-width:40ch">${nb("Ceny, postupy a řemeslo architektonické vizualizace. Píšeme z praxe studia, které vizualizace tvoří od roku " + SITE.since + ".")}</p></div>
  <div class="posts">${POSTS.map(postCard).join("")}</div>
</section>`;
  return page({ path: "/blog-archivisual", cur: "/blog-archivisual", title: "Blog o 3D vizualizacích | Archivisual", desc: "Články o 3D vizualizacích: kolik stojí, jak probíhá tvorba, fotozákres, virtuální prohlídky, staging a práce se světlem.", body, schema: ld(crumbsLd([["Úvod", "/"], ["Blog", "/blog-archivisual"]])) });
}

async function post(p) {
  const url = "/" + p.slug;
  const rel = POSTS.filter(x => x !== p && x.tags.some(t => p.tags.includes(t))).concat(POSTS.filter(x => x !== p)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  const fmt = d => new Date(d).toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" });
  const upd = p.updated || p.date;
  const date = p.date ? fmt(p.date) + (p.updated && p.updated !== p.date ? " · aktualizováno " + fmt(p.updated) : "") : upd ? "aktualizováno " + fmt(upd) : "";
  const body = `
<header class="page-head wrap"><nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><a href="/blog-archivisual">Blog</a></nav><h1>${nb(esc(p.title))}</h1></header>
<div class="wrap"><div class="art-hero">${pic(blogBase(p), p.title, { lazy: false })}</div></div>
<article class="art wrap">
  <p class="meta">Matěj Kudlička, 3D artist${date ? " · " + date : ""} · ${p.tags.join(", ")}</p>
  <div class="prose">${artFigs(nb(p.body).replace("{{CENIK}}", ""))}</div>
  ${p.faq ? `<div class="faq"><h2 class="sec-h" style="margin:24px 0 8px">Časté otázky</h2>${p.faq.map(([q, a]) => `<details><summary>${nb(q)}</summary><p>${nb(a)}</p></details>`).join("")}</div>` : ""}
  <div class="author"><div><b>Matěj Kudlička</b><br><span class="muted">3D artist, Archivisual. Studio tvoří vizualizace od roku ${SITE.since}.</span></div></div>
  <div class="cta-box"><h2>Chystáte projekt?</h2><p>${nb("Pošlete nám výkresy nebo model a připravíme nabídku na míru.")}</p><a class="btn solid" href="#kontakt" style="justify-self:start">${CTA}</a></div>
</article>
<section class="wrap related" style="padding-block:clamp(56px,8vw,100px)"><h2 class="sec-h">Související články</h2><div class="posts">${rel.map(postCard).join("")}</div></section>`;
  const nodes = [crumbsLd([["Úvod", "/"], ["Blog", "/blog-archivisual"], [p.title, url]]),
    { "@type": "BlogPosting", headline: p.title, description: p.desc, image: SITE.url + blogImg(p), inLanguage: "cs", ...(p.date ? { datePublished: p.date } : {}), ...(upd ? { dateModified: upd } : {}), author: { "@type": "Person", name: "Matěj Kudlička", jobTitle: "3D artist", worksFor: { "@id": SITE.url + "/#studio" } }, publisher: { "@id": SITE.url + "/#studio" }, mainEntityOfPage: SITE.url + url }];
  if (p.faq) nodes.push({ "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return page({ path: url, cur: "/blog-archivisual", title: p.seo ? (p.seo.length <= 46 ? p.seo + " | Archivisual" : p.seo) : `${p.title} | Archivisual`, desc: p.desc, body, image: blogImg(p), schema: ld(...nodes) });
}

async function projectsIndex() {
  const body = `<section class="wrap" style="padding-top:calc(130px + env(safe-area-inset-top,0px))">
  <nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>Projekty</span></nav>
  <div class="work-head"><h1>Projekty</h1><p class="muted" style="max-width:44ch">${nb("Vybrané zakázky s celou sadou vizualizací a popisem atmosféry, kterou jsme chtěli zachytit.")}</p></div>
  <div class="pcards">${PROJECT_PAGES.map(p => projCard(p)).join("")}</div>
</section>`;
  return page({ path: "/projekty", cur: "/portfolio", title: "Projekty – 3D vizualizace | Archivisual", desc: `${PROJECT_PAGES.length} projektů architektonických 3D vizualizací: bytové domy, rodinné domy, interiéry, průmyslové areály a produkty. Studio Archivisual, Praha.`, body, schema: ld(crumbsLd([["Úvod", "/"], ["Projekty", "/projekty"]])) });
}

async function project(p, idx) {
  const url = pUrl(p), [cw] = p.items.find(([x]) => x.home) || p.items[0];
  const cats = [...new Set(p.items.map(([w]) => CATS[w.c]))].join(", ");
  const fig = ([w], wide) => `<figure class="${wide ? "wide" : ""}" data-full="${full(w)}" data-t="${esc(p.t)}" data-m="${esc([p.k, p.y, CATS[w.c]].filter(Boolean).join(" — "))}">${pic(wBase(w), p.t + " – " + CATS[w.c].toLowerCase() + (p.k ? ", vizualizace pro " + p.k : ""), { sizes: wide ? "100vw" : "(max-width:700px) 100vw, 33vw" })}</figure>`;
  const rest = p.items.filter(it => it[0] !== cw);
  const others = [1, 2, 3].map(k => PROJECT_PAGES[(idx + k) % PROJECT_PAGES.length]);
  const body = `
<section class="study-cover">${pic(wBase(cw), p.t + " – úvodní vizualizace", { lazy: false, sizes: "100vw", extra: cw.pos ? ` style="object-position:${cw.pos}"` : "" })}<div class="in wrap"><p class="kick">${esc([p.k, p.y].filter(Boolean).join(" · ")) || "Archivisual"}</p><h1>${esc(p.t)}</h1><a class="cv-down" href="#obsah" aria-label="Pokračovat na popis projektu"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v11M3 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a></div></section>
<div class="wrap" id="obsah"><div class="sfacts">${[[p.items.length, "vizualizací"], [p.y, "rok"], [p.k, "klient"], [cats, "typ záběrů", 1]].filter(f => f[0]).map(([a, b, sm]) => `<div><b${sm ? ' class="sm"' : ""}>${esc(a)}</b><span>${b}</span></div>`).join("")}</div></div>
<section class="wrap"><div class="two-col"><h2>Atmosféra</h2><div><p class="big">${nb(esc(p.desc))}</p>${p.id === "2026_LivingSolutions_Kosicka" ? `<p style="margin-top:24px"><a class="btn" href="/studie/kosicka-courtyard">Případová studie Košická Courtyard</a></p>` : ""}${p.k ? (c => `<p class="credit">Vizualizace jsme připravili pro ${c && c[1] ? `<a href="${c[1]}" target="_blank" rel="noopener">${esc(p.k)}</a>` : esc(p.k)}.</p>`)(CLIENTS.find(([n]) => n.toLowerCase().startsWith(p.k.toLowerCase()))) : ""}${PROJECT_LINKS[p.slug] ? `<div class="plinks"><p>${nb(esc(PROJECT_LINKS[p.slug].note))}</p><ul>${PROJECT_LINKS[p.slug].links.map(([t, u, src]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)} <span aria-hidden="true">↗</span></a><small>${esc(src)}</small></li>`).join("")}</ul></div>` : ""}</div></div></section>
${VIDEOS.filter(v => v.p === p.id).length ? `<section class="wrap" style="padding-top:0"><div class="vids">${VIDEOS.filter(v => v.p === p.id).map(videoFig).join("")}</div></section>` : ""}
<section class="wrap" style="padding-top:0"><div class="sgal pgal">${rest.length > 1 ? `<div class="scol">${rest.map(it => fig(it)).join("")}</div>` : rest.map(it => fig(it, true)).join("")}</div></section>
<section class="wrap related" style="padding-block:clamp(56px,8vw,100px)"><div class="work-head"><h2 style="font-size:var(--s-xl)">Další projekty</h2><a class="btn" href="/projekty">Všechny projekty</a></div><div class="pcards">${others.map(o => projCard(o)).join("")}</div></section>`;
  return page({ path: url, cur: "/portfolio", title: (t => t.length > 62 ? `${p.t} | 3D vizualizace Archivisual` : t)(`${p.t}${p.k ? " – " + p.k : ""} | 3D vizualizace Archivisual`), desc: `${p.t}${p.k ? " (" + p.k + (p.y ? ", " + p.y : "") + ")" : p.y ? " (" + p.y + ")" : ""}: ${p.items.length} vizualizací. ${p.desc}`.slice(0, 300), body, image: "/" + wBase(cw) + ".jpg",
    schema: ld(crumbsLd([["Úvod", "/"], ["Projekty", "/projekty"], [p.t, url]]), { "@type": "CreativeWork", name: p.t, description: p.desc, ...(p.y ? { dateCreated: String(p.y) } : {}), creator: { "@id": SITE.url + "/#studio" }, ...(p.k ? { sourceOrganization: { "@type": "Organization", name: p.k } } : {}), image: p.items.map(([w]) => SITE.url + "/" + wBase(w) + ".jpg") }) });
}


const TEAM_FOTO = Object.fromEntries(SITE.team.map(t => [t.foto, ["jpg", "jpeg", "png", "webp"].map(e => `team/${t.foto}.${e}`).find(f => existsSync(f))]));
async function teamPic(t) {
  const src = TEAM_FOTO[t.foto];
  if (!src) return `<div class="tm-ph" aria-hidden="true"><span>${t.name.split(" ").map(x => x[0]).join("")}</span></div>`;
  for (const w of [480, 960]) await write(`img/tym/${t.foto}-${w}.webp`, await sharp(src).rotate().resize(w, Math.round(w * 1.25), { fit: "cover", position: "attention" }).webp({ quality: 82 }).toBuffer());
  return `<img src="/img/tym/${t.foto}-960.webp" srcset="/img/tym/${t.foto}-480.webp 480w, /img/tym/${t.foto}-960.webp 960w" sizes="(max-width:700px) 100vw, 40vw" width="960" height="1200" alt="${esc(t.name)}, ${esc(t.role.toLowerCase())} studia Archivisual" loading="lazy" decoding="async">`;
}
async function teamBlock() {
  return `<div class="team">${(await Promise.all(SITE.team.map(async t => `<article class="tm"><figure>${await teamPic(t)}</figure><h3>${esc(t.name)}</h3><p class="tm-role">${esc(t.role)}</p><p>${nb(esc(t.bio))}</p><p class="tm-c"><a href="tel:${t.tel}">${t.telL}</a><a href="mailto:${t.email}">${t.email}</a></p></article>`))).join("")}</div>`;
}

async function about() {
  const body = `<section class="wrap" style="padding-top:calc(130px + env(safe-area-inset-top,0px))"><nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>O nás</span></nav>
<h1 class="big">Kdo stojí za Archivisualem</h1>
<div class="two-col" style="margin-top:clamp(28px,4vw,56px)"><p class="kick">Studio od roku ${SITE.since}</p><div><p class="big" style="font-size:var(--s-l);max-width:34ch">${nb(`Archivisual je studio architektonických vizualizací v pražském Karlíně. Od roku ${SITE.since} ukazujeme developerům, architektům a designérům, jak budou jejich stavby a interiéry vypadat, dřív než se postaví.`)}</p><p style="margin-top:20px;max-width:60ch">${nb("Spojuje nás pohled 3D artisty a architekta. Proto u nás nevznikají jen hezké obrázky, ale vizualizace, které sedí s projektem: správné měřítko, materiály, světlo a okolí. Komunikujete přímo s námi, bez prostředníků, od prvních podkladů po poslední úpravu.")}</p></div></div></section>
<section class="wrap" style="padding-top:0">${await teamBlock()}</section>
<section class="wrap"><div class="two-col"><h2>Jak pracujeme</h2><ol class="steps-mini"><li><b>Podklady</b><span>${nb("Pošlete výkresy, model nebo skicu. Řekneme cenu a termín.")}</span></li><li><b>Pohledy a světlo</b><span>${nb("Navrhneme záběry a náladu, schválíte je na náhledech.")}</span></li><li><b>Detaily a výstup</b><span>${nb("Doladíme materiály, zeleň a lidi, předáme vizualizace v plném rozlišení.")}</span></li></ol></div></section>
<section class="wrap" style="padding-top:0"><div class="two-col"><h2>Pracovali jsme pro</h2><div class="clients">${CLIENTS.map(([n, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${n}</a>` : `<span>${n}</span>`).join("")}</div></div></section>`;
  return page({ path: "/o-nas", cur: "/o-nas", title: "O nás – kdo stojí za Archivisualem | Archivisual", desc: `Studio Archivisual: 3D artist Matěj Kudlička a architekt Michele Corradini. Architektonické vizualizace od roku ${SITE.since}, ateliér v Praze 8 – Karlíně.`, body, schema: ld(crumbsLd([["Úvod", "/"], ["O nás", "/o-nas"]]), { "@type": "AboutPage", name: "O nás", url: SITE.url + "/o-nas", about: { "@id": SITE.url + "/#studio" }, mainEntity: SITE.team.map(t => ({ "@type": "Person", name: t.name, jobTitle: t.role, email: t.email, worksFor: { "@id": SITE.url + "/#studio" } })) }) });
}

async function kontakt() {
  const body = `<section class="wrap" style="padding-top:calc(130px + env(safe-area-inset-top,0px));padding-bottom:0"><nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>Kontakt</span></nav><h1 class="big">Kontakt</h1><p style="margin-top:16px;font-size:var(--s-l);font-weight:300">${nb("Ateliér v pražském Karlíně. Napište nám, zavolejte, nebo pošlete podklady přes formulář.")}</p></section>
<section class="wrap" style="padding-bottom:0"><div class="work-head"><h2 style="font-size:var(--s-xl)">S kým budete mluvit</h2><a class="btn" href="/o-nas">Více o nás</a></div><p style="max-width:60ch;margin-bottom:clamp(24px,3vw,40px)">${nb(`Jsme malé studio, takže vám odpovídá přímo ten, kdo na vizualizacích pracuje. Vizualizace děláme od roku ${SITE.since}.`)}</p>${await teamBlock()}</section>`;
  return page({ path: "/kontakt", cur: "/kontakt", title: "Kontakt – ateliér 3D vizualizací v Praze 8 | Archivisual", desc: `Kontakt na studio Archivisual: ${SITE.email}, ${SITE.phones.map(p => p.label).join(", ")}, ${SITE.address.street}, Praha 8 – Karlín.`, body, schema: ld(crumbsLd([["Úvod", "/"], ["Kontakt", "/kontakt"]])) });
}

async function privacy() {
  const c = SITE.company;
  const who = c ? c.map(x => `${x.name}, IČO ${x.ico}, se sídlem ${x.seat}`).join(", a ") + ", kteří spolupracují pod značkou Archivisual (ateliér " + SITE.address.street + ", " + SITE.address.zip + " " + SITE.address.city + ")" : `studio Archivisual, ${SITE.address.street}, ${SITE.address.zip} ${SITE.address.city}`;
  const body = `<header class="page-head wrap"><nav class="crumbs" aria-label="Drobečková navigace"><a href="/">Úvod</a><span>/</span><span>Ochrana osobních údajů</span></nav><h1>Zásady ochrany osobních údajů</h1></header>
<article class="art wrap"><div class="prose">
<p class="lead">${nb(SITE.ga4 ? "Osobní údaje zpracováváme jen v rozsahu nutném k vyřízení vaší poptávky. Analytické cookies Google Analytics používáme jen s vaším souhlasem." : "Osobní údaje zpracováváme jen v rozsahu nutném k vyřízení vaší poptávky. Na webu nepoužíváme žádné cookies. Návštěvnost měříme anonymně službou Vercel Web Analytics, která cookies neukládá a neidentifikuje konkrétní osoby.")}</p>
${SITE.ga4 ? `<h2 id="cookies">Cookies a měření návštěvnosti</h2><p>${nb("Základní měření návštěvnosti děláme anonymně službou Vercel Web Analytics bez cookies. Jen pokud v liště kliknete na „Přijmout“, použijeme také Google Analytics 4 (Google Ireland Ltd.), která ukládá analytické cookies (_ga, _ga_*) na 14 měsíců, abychom viděli, které stránky lidé čtou a odkud přicházejí. IP adresy Google Analytics neukládá. Bez souhlasu Google Analytics cookies neukládá. Souhlas můžete kdykoli změnit:")} <a href="#" data-cc-open>${nb("nastavení cookies")}</a>.</p>` : ""}
<h2>Kdo údaje zpracovává</h2><p>${nb((c ? "Správci osobních údajů jsou " : "Správcem osobních údajů je ") + who + ". Kontakt: ")}<a href="mailto:${SITE.email}">${SITE.email}</a>, ${SITE.phones[0].label}.</p>
<h2>Jaké údaje a proč</h2><p>${nb("Když nám pošlete poptávku přes formulář, zpracujeme jméno a název firmy, e-mail, telefon (pokud ho vyplníte), text zprávy a přiložené soubory. Údaje použijeme jen k odpovědi na poptávku a k přípravě nabídky. Právním základem je jednání o smlouvě na vaši žádost (čl. 6 odst. 1 písm. b) GDPR).")}</p>
<h2>Jak dlouho údaje uchováváme</h2><p>${nb("Po dobu vyřizování poptávky. Pokud nedojde ke spolupráci, poptávku smažeme nejpozději do 2 let. Pokud spolupráce vznikne, uchováváme údaje po dobu, kterou ukládají účetní a daňové předpisy.")}</p>
<h2>Kdo další k údajům má přístup</h2><ul>
<li><b>Resend</b> (resend.com) – ${nb("služba, která obsah formuláře doručí na náš e-mail.")}</li>
<li><b>Vercel Inc.</b> – ${nb("poskytovatel hostingu, na kterém web běží, a anonymního měření návštěvnosti bez cookies.")}</li>
<li>${nb("Poskytovatel naší e-mailové schránky, ve které poptávky ukládáme.")}</li></ul>
<p>${nb("Někteří z těchto poskytovatelů sídlí mimo Evropskou unii (USA). Předání probíhá na základě standardních smluvních doložek nebo rámce pro ochranu osobních údajů mezi EU a USA.")}</p>
<h2>Vaše práva</h2><p>${nb("Máte právo na přístup k údajům, jejich opravu, výmaz, omezení zpracování, přenositelnost a právo vznést námitku. Stačí napsat na")} <a href="mailto:${SITE.email}">${SITE.email}</a>. ${nb("Máte také právo podat stížnost u Úřadu pro ochranu osobních údajů (uoou.gov.cz).")}</p>
<h2>Cookies a úložiště prohlížeče</h2><p>${nb("Web nepoužívá cookies. V úložišti vašeho prohlížeče si pamatuje jen to, zda jste už viděli úvodní animaci a jaké zobrazení galerie jste zvolili. Písmo načítáme z našeho serveru, ne od Googlu.")}</p>
<p class="muted">Platné od ${new Date(BUILD_DATE).toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" })}.</p>
</div></article>`;
  return page({ path: "/ochrana-osobnich-udaju", title: "Zásady ochrany osobních údajů | Archivisual", desc: "Jak studio Archivisual zpracovává osobní údaje z poptávkového formuláře, kdo k nim má přístup a jaká máte práva.", body, schema: ld(crumbsLd([["Úvod", "/"], ["Ochrana osobních údajů", "/ochrana-osobnich-udaju"]])) });
}

async function simple(p, title, h, text) {
  return page({ path: p, noindex: true, title: `${title} | Archivisual`, desc: text, body: `<section class="wrap" style="padding-top:calc(150px + env(safe-area-inset-top,0px))"><h1 class="big">${h}</h1><p style="margin-top:20px;font-size:var(--s-l)">${nb(text)}</p><p style="margin-top:28px"><a class="btn" href="/">Zpět na úvod</a> <a class="btn" href="/portfolio">Prohlédnout portfolio</a></p></section>` });
}

/* ---------- běh ---------- */
await fs.mkdir(OUT, { recursive: true });
await images();
await fs.mkdir(path.join(OUT, "assets"), { recursive: true });
await fs.copyFile("src/site.css", path.join(OUT, "assets/site.css"));
await fs.copyFile("src/site.js", path.join(OUT, "assets/site.js"));
if (sharp) { try {
  const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`);
  const [, , vw, vh] = LOGO.vb.split(/\s+/).map(Number); const lw = 300, lh = Math.round(lw * vh / vw);
  const logo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.vb}" width="${lw}" height="${lh}"><path fill="#fff" d="${LOGO.d}"/>${LOGO.dot ? `<circle cx="${LOGO.dot.cx}" cy="${LOGO.dot.cy}" r="${LOGO.dot.r}" fill="#C98A2E"/>` : ""}</svg>`);
  await write("img/og.jpg", await sharp(path.join(OUT, wBase(WORK[HERO[0]]) + "-2400.webp")).resize(1200, 630, { fit: "cover" }).composite([{ input: shade }, { input: logo, left: 56, top: 630 - lh - 50 }]).jpeg({ quality: 82 }).toBuffer());
} catch (e) { console.warn("OG:", e.message); } }

await write("index.html", await home());
await write("portfolio.html", await portfolio());
for (const s of STUDIES) await write(`studie/${s.slug}.html`, await study(s));
await write("blog-archivisual.html", await blogIndex());
for (const p of POSTS) await write(`${p.slug}.html`, await post(p));
await write("projekty.html", await projectsIndex());
for (const [i, p] of PROJECT_PAGES.entries()) await write(`projekty/${p.slug}.html`, await project(p, i));
await write("kontakt.html", await kontakt());
await write("o-nas.html", await about());
await write("ochrana-osobnich-udaju.html", await privacy());
await write("dekujeme.html", await simple("/dekujeme", "Děkujeme", "Děkujeme, poptávka je odeslaná", "Ozveme se vám s cenou a termínem. Pokud spěcháte, zavolejte nám."));
await write("404.html", await simple("/404", "Stránka nenalezena", "Tuhle stránku jsme nenašli", "Možná se přesunula. Zkuste galerii, blog, nebo nám napište."));

const urls = ["/", "/portfolio", "/projekty", ...PROJECT_PAGES.map(pUrl), "/kontakt", "/o-nas", "/ochrana-osobnich-udaju", ...STUDIES.map(s => "/studie/" + s.slug), "/blog-archivisual", ...POSTS.map(p => "/" + p.slug)];
await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE.url}${u}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join("\n")}\n</urlset>\n`);
await write("robots.txt", NOINDEX ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
await write("llms.txt", `# Archivisual\n\n> Pražské studio architektonických 3D vizualizací (od roku ${SITE.since}), Šaldova 544/6, Praha 8 – Karlín. Exteriérové a interiérové vizualizace, animace, letecké záběry a fotozákresy, virtuální prohlídky 360°, produktové vizualizace a developerský servis.\n\n- Kontakt: ${SITE.email}, ${SITE.phones.map(p => p.label + " (" + p.who + ")").join(", ")}\n- [Galerie](${SITE.url}/portfolio)\n${STUDIES.map(s => `- [Studie: ${s.title}](${SITE.url}/studie/${s.slug}): ${s.desc}`).join("\n")}\n\n## Blog\n${POSTS.map(p => `- [${p.title}](${SITE.url}/${p.slug}): ${p.desc}`).join("\n")}\n`);
console.log(`Hotovo: ${urls.length} stránek, ${WORK.length} vizualizací, ${PROJECT_PAGES.length} projektů, ${POSTS.length} článků.`);
