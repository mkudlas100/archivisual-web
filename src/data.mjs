// Jediný zdroj pravdy pro fakta webu Archivisual.
export const SITE = {
  name: "Archivisual",
  url: "https://www.archivisual.cz",
  since: 2006,
  email: "kontakt@archivisual.cz",
  ga4: "G-96X36HHLJC", // měřicí ID Google Analytics 4, např. "G-XXXXXXX"; s ním se zapne cookie lišta (Consent Mode v2)
  phones: [
    { tel: "+420724589403", label: "+420 724 589 403", who: "Matěj Kudlička" },
    { tel: "+420608776171", label: "+420 608 776 171", who: "Michele Corradini" },
  ],
  address: { street: "Šaldova 544/6", zip: "186 00", city: "Praha 8 – Karlín", country: "CZ", lat: 50.0923679, lng: 14.4561536 },
  map: "https://www.google.com/maps?cid=5134887886334268793",
  // Firemní profil Google „Archivisual“ (architektonická firma), stav 30. 11. 2026: 5,0 z 3 recenzí
  google: { url: "https://www.google.com/maps?cid=5134887886334268793", rating: "5,0", count: 3 },
  social: [
    ["Instagram", "https://www.instagram.com/archivisual_archviz/"],
    ["Behance", "https://www.behance.net/archivisual_cz"],
    ["Pinterest", "https://cz.pinterest.com/matjkudlika/archivisual/"],
  ],
  // Provozovatel pro patičku a zásady ochrany osobních údajů – doplnit podle rejstříku (čeká na klienta)
  // Provozovatelé (ARES, ověřeno 30. 11. 2026): dvě fyzické osoby podnikající pod značkou Archivisual
  company: [
    { name: "Matěj Kudlička", ico: "74389840", seat: "Krhanice 289, 257 42 Krhanice" },
    { name: "Michele Corradini", ico: "76539440", seat: "Opatovice I 27, 286 01 Opatovice I" },
  ],
  team: [
    // Fotka: team/<foto>.jpg (na výšku 4:5). Dokud chybí, ukazují se iniciály.
    { name: "Matěj Kudlička", role: "3D artist", email: "kudlicka@archivisual.cz", tel: "+420724589403", telL: "+420 724 589 403", foto: "matej", bio: "Stará se o scénu, světlo a výsledný obraz. Od prvního modelu po poslední retuš hlídá, aby vizualizace působila jako fotka hotové stavby." },
    { name: "Michele Corradini", role: "Architekt", email: "corradini@archivisual.cz", tel: "+420608776171", telL: "+420 608 776 171", foto: "michele", bio: "Čte projekt očima architekta. Hlídá měřítko, materiály a souvislosti s okolím, aby obraz odpovídal tomu, co se opravdu postaví." },
  ],
};

export const CDN = "https://cloud-1de12d.becdn.net/media/";

export const CATS = { ext: "Exteriér", int: "Interiér", air: "Letecké a nadhledy", ind: "Industriál", prod: "Produktové vizualizace", exp: "Expozice", sch: "Axonometrie a schémata" };

// Fotky a projekty z podkladů ve složce Foto (generuje tools/projects.json → src/work.mjs).
import { PROJECTS, PHOTOS } from "./work.mjs";
const BY_ID = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
// t = název projektu, k = klient (Bogle Architects atd.), y = rok, c = kategorie, home = výběr top 10, p = projekt
const ALL = PHOTOS.map(w => ({ f: w.f, file: w.f, t: BY_ID[w.p].t, k: w.k, y: w.y, c: w.c, home: w.top, pos: w.pos, p: BY_ID[w.p] }));
// top 10 střídat po projektech (ať nejsou stejné projekty vedle sebe), pak zbytek od nejnovějších
const spread = list => { const g = new Map(); list.forEach(w => { if (!g.has(w.p)) g.set(w.p, []); g.get(w.p).push(w); }); const out = []; while (out.length < list.length) for (const a of g.values()) if (a.length) out.push(a.shift()); return out; };
export const WORK = [...spread(ALL.filter(w => w.home)), ...spread(ALL.filter(w => !w.home))];
export { PROJECTS };
export const PROJECT_PAGES = PROJECTS.filter(p => p.slug).map(p => ({ ...p, items: WORK.map((w, i) => [w, i]).filter(([w]) => w.p === p) }))
  .sort((a, b) => (b.items.some(([w]) => w.home) - a.items.some(([w]) => w.home)) || (b.y - a.y) || b.items.length - a.items.length);

// Práce (úvod i /portfolio): jen exteriéry a interiéry, občas průmyslová hala z většího projektu.
const BEST_INT = ["Kosicka", "Milano", "Vinohrady", "KrizikovaB11", "Smolnice", "CarneaInterior", "Zbuzany", "BusDepot", "Iris1Most", "CentrumPankrac"];
const idx = f => WORK.map((w, i) => f(w) ? i : -1).filter(i => i >= 0);
const sp = ids => spread(ids.map(i => WORK[i])).map(w => WORK.indexOf(w));
const rank = w => { const k = BEST_INT.findIndex(n => w.p.id.endsWith("_" + n)); return k < 0 ? 99 : k; };
const E = idx(w => w.c === "ext"), I = idx(w => w.c === "int").sort((a, b) => rank(WORK[a]) - rank(WORK[b]) || (WORK[b].y - WORK[a].y));
const big = new Set(Object.entries(ALL.reduce((o, w) => (w.c === "ind" && (o[w.p.id] = (o[w.p.id] || 0) + 1), o), {})).filter(([, n]) => n >= 2).map(([id]) => id));
const N = sp(idx(w => w.c === "ind" && big.has(w.p.id)));
const Ip = sp(I.slice(0, 30)).concat(I.slice(30));
export const MAIN = []; { let e = 0, i = 0, n = 0; while (e < E.length || i < Ip.length || n < N.length) { for (let k = 0; k < 2 && e < E.length; k++) MAIN.push(E[e++]); if (i < Ip.length) MAIN.push(Ip[i++]); if (n < N.length && (MAIN.length >= 18 && MAIN.length % 9 < 3 || (e >= E.length && i >= Ip.length))) MAIN.push(N[n++]); } }
export const HOME_N = 24;

// ukázky u služeb (index = pořadí v SERVICES)
export const EXTRA = { 3: { id: "letecke", items: spread(ALL.filter(w => w.c === "air")).map(w => WORK.indexOf(w)) }, 6: { id: "produkty", items: spread(ALL.filter(w => w.c === "prod" || w.c === "exp")).map(w => WORK.indexOf(w)) }, 7: { id: "schemata", items: spread(ALL.filter(w => w.c === "sch")).map(w => WORK.indexOf(w)) } };

// úvodní prolínačka: vybrané záběry z top 10
const pick = f => WORK.findIndex(w => w.f.startsWith(f));
// Galerie na úvodu: titulní fotky projektů ze složky Foto/top 10, karta vede na celý projekt.
export const COVERS = [
  // nejdřív interiéry a rezidenční projekty, haly VGP rozptýlené a nikdy vedle sebe ani pod sebou
  "2026_LivingSolutions_Kosicka_INT_01", "2026_Oikoi_Barrandov_EXT_08", "2025_Corradini_Milano_INT_07",
  "2026_JKH_NaLukach_EXT_02", "2026_LivingSolutions_Vinohrady_INT_02", "2024_Archivisual_Jinonice_EXT_05_ai",
  "2023_Archivisual_CarneaInterior_INT_16_ai", "2026_Oikoi_Kreslice_EXT_02", "2024_Archum_Nymburk_EXT_11_v02",
  "2024_Krupa_Smolnice_EXT_06", "2026_VGP_Bilbao_EXT_02", "2020_BogleArchitects_ExchangeHouse_EXT_02_ai",
  "2020_Archivisual_Lihovarska_EXT_04_ai", "2026_Archivisual_Zvonkova_EXT_05", "2026_VGP_LeVerriere_EXT_08",
  "2025_Archum_CimiceDrahan_EXT_01_v03", "2022_OKPyrus_Stodola_EXT_02_ai", "2020_BogleArchitects_Rugby_EXT_06_ai",
  "2025_VGP_Velizy_EXT_03", "2020_Oikoi_SkodaBooth_INT_02", "2025_Archum_VRT_EXT_03_v03",
  "2023_Archivisual_Scenografie_EXT_09_ai", "2022_VGP_Erfurt3_EXT_06", "2018_BogleArchitects_Ichtys_EXT_02_ai",
  "2026_Krupa_KlinikaZasov_EXT_03_v02", "2023_Archivisual_Museum_EXT_01_ai", "2026_VGP_DesGraves_EXT_02",
  "2023_Archivisual_DesertVillas_EXT_01_ai", "2022_VGP_Leipzig_EXT_02", "2025_Krupa_Zbuzany_EXT_05"].map(f => { const i = pick(f); if (i < 0) throw new Error("Chybí titulní fotka " + f); return i; });
// Práce: každý projekt jen jednou s jedním náhledem. Nejdřív projekty z top 10 v pořadí COVERS, pak ostatní
// (nejnovější první, střídání exteriér / interiér / industriál). Bez produktů, expozic, schémat a skrytých projektů.
const HIDDEN = new Set(["2026_Arep_Ladvi"]);
{ const seen = new Set(COVERS.map(i => WORK[i].p)); const pickOne = list => list.find(w => w.home) || list.find(w => w.c === "ext") || list.find(w => w.c === "int") || list.find(w => w.c === "ind");
  const byP = new Map(); WORK.forEach(w => { if (!byP.has(w.p)) byP.set(w.p, []); byP.get(w.p).push(w); });
  const rest = [...byP.entries()].filter(([p, l]) => !seen.has(p) && !HIDDEN.has(p.id)).map(([p, l]) => pickOne(l.filter(w => ["ext", "int", "ind"].includes(w.c)))).filter(Boolean)
    .sort((a, b) => (b.y || 0) - (a.y || 0) || (b.p.slug ? 1 : 0) - (a.p.slug ? 1 : 0));
  const q = { ext: rest.filter(w => w.c === "ext"), int: rest.filter(w => w.c === "int"), ind: rest.filter(w => w.c === "ind") }; const mix = [];
  while (q.ext.length || q.int.length || q.ind.length) { for (let k = 0; k < 2 && q.ext.length; k++) mix.push(q.ext.shift()); if (q.int.length) mix.push(q.int.shift()); if (q.ind.length && mix.length % 6 === 3) mix.push(q.ind.shift()); if (!q.ext.length && !q.int.length) mix.push(...q.ind.splice(0)); }
  MAIN.splice(0, MAIN.length, ...COVERS, ...mix.map(w => WORK.indexOf(w))); }
// Portfolio: na konec všechny produktové vizualizace a expozice (Foto/Produkty a Foto/Výstava), projekty rozprostřené
{ const have = new Set(MAIN); MAIN.push(...spread(ALL.filter(w => (w.c === "prod" || w.c === "exp") && !HIDDEN.has(w.p.id))).map(w => WORK.indexOf(w)).filter(i => i >= 0 && !have.has(i))); }
export const HERO = ["2026_Oikoi_Barrandov_EXT_08", "2026_Oikoi_Kreslice_EXT_05", "2026_JKH_NaLukach_EXT_02", "2025_Archum_VRT_EXT_03_v03", "2024_Krupa_Smolnice_EXT_05"].map(pick).filter(i => i >= 0);

// Videa (static/video): mp4 zmenšené pro web + plakát webp. p = projekt, ke kterému video patří.
export const VIDEOS = [
  { id: "interiery-pro-developery", t: "Interiéry pro developerské projekty", m: "Archivisual · 2026 · video prezentace", p: null, home: true },
  { id: "scenografie-cesky-krumlov", t: "Scénografie – Český Krumlov", m: "Archivisual · 2023 · animace", p: "2023_Archivisual_Scenografie" },
  { id: "vgp-porto-vila-nova-de-gaia", t: "VGP Park Vila Nova de Gaia", m: "VGP · 2026 · animace", p: null },
  { id: "lihovarska-lokomotiva", t: "Lokomotiva Libeň – animace", m: "Archivisual · 2026 · animace", p: "2020_Archivisual_Lihovarska", ar: "1/1" },
];
export const SERVICES = [
  ["Exteriérové vizualizace", "Budovy a krajina ve všech fázích projektu, od soutěžního návrhu po prodejní kampaň. Hlídáme každý detail i denní dobu, která stavbě nejvíc sluší.", [["/portfolio#ext", "Ukázky exteriérů"], ["/studie/kosicka-courtyard", "Studie Košická Courtyard"]]],
  ["Interiérové vizualizace", "Realistické interiéry, ve kterých si klient představí, jak bude prostor žít. Materiály, světlo a vybavení podle návrhu architekta.", [["/portfolio#int", "Ukázky interiérů"], ["/studie/vrsovice-interier", "Studie bytu ve Vršovicích"]]],
  ["Video prezentace a animace", "Průlety, průchody a krátká videa pro web a sociální sítě, která srozumitelně vysvětlí celý projekt.", [["/projekty/scenografie", "Scénografie Český Krumlov"]]],
  ["Letecké záběry a fotozákresy", "Pořídíme letecké snímky pozemku a stavbu do nich přesně zakreslíme. Víme, jaké záběry pro zákres potřebujete.", [["/fotozakres-stavby", "Jak vzniká fotozákres"]]],
  ["Virtuální prohlídky", "Z vizualizací vytvoříme 360° interaktivní prohlídku. Klient si prostory projde online z pohodlí domova.", [["/virtualni-prohlidka-360", "Jak vzniká prohlídka 360°"]]],
  ["Virtuální staging", "Prázdný nebo zastaralý byt zařídíme ve vizualizaci, aby si kupující dokázal představit svůj budoucí domov.", [["/virtualni-staging", "Článek o virtuálním stagingu"]]],
  ["Produktové vizualizace", "Nábytek, svítidla i expozice v kvalitě pro katalogy, prezentace a e-shopy.", [["/projekty/hodinky-krr", "Hodinky KRR"], ["/projekty/hi-tech-garaz", "Hi-tech garáž"], ["/projekty/expozice-skoda-enyaq", "Expozice Škoda"], ["/jak-3d-vizualizace-meni-svet", "Článek o produktových vizualizacích"]]],
  ["Architektonické soutěže a studie", "Vizualizace, které pomáhají vyhrávat soutěže a přesvědčit investora o hodnotě návrhu.", []],
];

export const CLIENTS = [
  ["Czechbuilding", "https://www.czechbuildings.cz/"], ["Oikoi", "https://www.oikoi.eu/"], ["KRR Architektura", "https://www.krr.cz/"], ["VGP", "https://www.vgpparks.eu/"],
  ["Prosun", "https://www.prosun.cz/"], ["Centrum výzkumu Řež", "https://www.cvrez.cz/"], ["ÚJV Řež", "https://www.ujv.cz/"],
  ["Anfilov", "http://anfilov.cz/"], ["Studio Rema 93", "https://www.studiorema93.cz/"], ["Bogle Architects", "https://www.boglearchitects.com/"],
  ["Archum architekti", "https://www.archum.cz/"], ["OK Pyrus", "https://www.okpyrus.cz/"], ["JKH Architects", "https://jkhatelier.com/"], ["AREP", "https://www.arep.fr/"],
  ["Living Solutions", ""], ["Cairepro", "https://www.cairepro.it/en/"],
];

export const TESTIMONIALS = [
  ["Archivisual je naším dlouholetým partnerem na tvorbu 3D vizualizací pro větší architektonické projekty i menší soutěže. Naše spolupráce je vždy profesionální a výsledky perfektně odpovídají našim představám.", "Ing. arch. Marek Veleba", "Oikoi Architekti, CEO"],
  ["Studio Archivisual pro nás realizuje interiérové vizualizace našich bytových projektů od konceptu po prezentace. Vizualizace velmi pomáhají klientovi si představit prostor a uvědomit si jeho potenciál.", "Lenka Hanžlová", "Jednatelka, Czechbuilding"],
  // recenze z firemního profilu Google (doslovně, 30. 11. 2026)
  ["Služby studia Archivisual jsem opakovaně použil pro své klienty. Jejich práce je totiž výjimečná díky vysoké kvalitě zpracování, smyslu pro detail a estetiku. Moji klienti byli vždy nadšeni a mně to tak pomáhá dodávat dechberoucí prezentace. Díky!", "Simon Anfilov", "Recenze na Googlu ★★★★★", "google"],
  ["Studio Archivisual pro nás realizovalo zakázku na 3D vizualizace produktového portfolia naší společnosti, a to k naší plné spokojenosti. Vizualizace byly dodány v domluveném termínu a dle našeho očekávání. Ve spolupráci budeme rádi pokračovat.", "PROSUN ES s.r.o.", "Recenze na Googlu ★★★★★", "google"],
];

// Ceník podle kalkulace na archivisual.cz/kalkulace (stav 6. 11. 2026), ceny bez DPH.
// [skupina, položka, cena v Kč (null = individuálně), jednotka]
export const PRICES = [
  ["Záběry", "Exteriérový fotorealistický render", 14000, "za záběr"],
  ["Záběry", "Interiérový záběr", 12000, "za záběr"],
  ["Záběry", "Zákres do letecké fotografie (3D model + dron)", 12000, "za záběr"],
  ["Záběry", "Siteplan / ortofoto", 8000, "za záběr"],
  ["Záběry", "360° panoramatický záběr", 16000, "za záběr"],
  ["Animace", "Balíček 12s animace (video ze 3 záběrů)", 60000, "za balíček"],
  ["Animace", "Animovaný průlet 15 s", 60000, "za video"],
  ["Animace", "Oživení statického záběru pomocí AI", 6000, "za záběr"],
  ["Animace", "Animace bez lidí", 2200, "za sekundu"],
  ["Animace", "Animace s lidmi a stafáží", 4200, "za sekundu"],
  ["Focení a letecké záběry", "Focení ulice, menší projekt (půlden)", 12000, ""],
  ["Focení a letecké záběry", "Focení ulice, velký projekt (celý den)", 20000, ""],
  ["Focení a letecké záběry", "Letecký balíček (foto + video)", 20000, ""],
  ["Ostatní", "Dopracování scény (zeleň, terén, okolí)", 1300, "za hodinu"],
  ["Ostatní", "Extra vysoké rozlišení (10 000+ px)", null, "příplatek individuálně"],
];
export const kc = n => n == null ? "individuálně" : n.toLocaleString("cs-CZ").replace(/\s/g, "\u00A0") + "\u00A0Kč";

// Odkazy u projektu (podle slug). Weby jsou cizí, jen odkazujeme na realizovaný projekt.
export const PROJECT_LINKS = {
  "ragbyovy-areal": {
    note: "Projekt se právě realizuje. Zastupitelstvo Prahy schválilo nový stadion RC Tatra Smíchov v říjnu 2025 a v červenci 2026 rada města vybrala zhotovitele rekonstrukce areálu.",
    links: [["Schváleno: Tatra bude mít nový stadion", "https://www.rugbyunion.cz/novinky/schvaleno-tatra-bude-mit-novy-stadion", "Česká rugbyová unie"], ["Praha zrekonstruuje areál RC Tatra Smíchov", "https://www.archiweb.cz/n/domaci/praha-zrekonstruuje-areal-rc-tatra-smichov-prace-budou-stat-252-7-milionu-kc", "ArchiWeb"]],
  },
  "vrt": {
    note: "Vizualizace návrhu, který v otevřené architektonické soutěži Správy železnic na terminál Kořenice – Bečváry na trati VRT Střední Čechy získal 2. cenu (tým AREP – ARCHUM – AREP Architectes, 2025).",
    links: [["Terminál Kořenice – Bečváry VRT: výsledky soutěže", "https://www.cka.cz/souteze/databaze/rs-1-vrt-poricany-svetla-nad-sazavou-architektonicka-soutez-terminalu-korenice-becvary-vrt", "Česká komora architektů"], ["Terminál Kořenice – Bečváry: 2. místo", "https://vrtky.cz/architektura/terminal-korenice-becvary-vrt/2.-misto", "vrtky.cz (Správa železnic)"]],
  },
  "cimice-drahan": {
    note: "Vizualizace k urbanistické studii proměny Čimic v Praze 8. Studii představila veřejnosti výstava v obchodním centru Draháň (září 2026).",
    links: [["Výstava urbanistické studie představuje proměnu Čimic", "https://prahatv.eu/zprava/vystava-urbanisticke-studie-predstavuje-promenu-cimic/", "Praha TV"], ["Urbanistická studie Čimice – Drahaň", "https://praha.camp/en/prague-tomorrow/project/urbanisticka-studie-cimice-drahan", "CAMP – Praha zítra"]],
  },
  "zvonkova": {
    note: "Vizualizace používá developer k prodeji bytů v projektu Srdcovka Zvonková na Šumavě.",
    links: [["Srdcovka Zvonková", "https://www.srdcovkazvonkova.cz/", "web projektu"]],
  },
};
