// Články pro malé developery (30. 11. 2026). Fakta o trhu jen se zdrojem, rady z praxe studia jsou označené jako naše zkušenost.
export const DEV_POSTS = [
{
slug: "vizualizace-pro-predprodej-bytu",
date: "2026-11-30",
title: "Vizualizace pro předprodej bytů: co potřebuje malý developerský projekt",
seo: "Vizualizace pro předprodej bytů: průvodce pro malé developery",
desc: "Kolik vizualizací potřebuje projekt s 5 až 40 byty, kdy je objednat a jak je použít od banky po inzerát. Praktický průvodce z praxe studia Archivisual.",
img: "work:2024_Archum_Nymburk_EXT_13",
tags: ["Developeři", "Prodej"],
faq: [
  ["Kolik vizualizací potřebuje malý developerský projekt?", "U bytového domu s 5 až 40 byty obvykle stačí 3 až 5 exteriérů (hlavní pohled z ulice, pohled od zahrady, nadhled nebo zákres do okolí, případně večerní atmosféra) a 2 až 4 interiéry typických bytů. Víc záběrů dává smysl u projektů s více domy nebo s odlišnými typy bytů."],
  ["Kdy vizualizace objednat?", "Ideálně ve chvíli, kdy je architektonická studie ustálená a víte, jaké materiály fasády chcete. První pohledy pak poslouží pro banku a projednání, finální sada pro předprodej. Pozdní změny architektury znamenají přepracování scén."],
  ["Co potřebujete jako podklad?", "Výkresy nebo 3D model (Archicad, Revit, SketchUp), materiály fasády a oken, situaci s okolím a ideálně fotky pozemku. Pokud model neexistuje, postavíme ho podle výkresů."],
  ["Můžu vizualizace použít i na web projektu a do inzerce?", "Ano. Při předání dostanete obrázky v rozlišení pro web, tisk i velkoformátové bannery na plot staveniště. Práva k užití pro prezentaci projektu jsou součástí zakázky."],
],
body: `
<p class="lead">Malý developer obvykle prodává byty dřív, než dům stojí. Kupující tak místo prohlídky hotového bytu rozhoduje podle obrázků, půdorysů a důvěry. Vizualizace proto nejsou ozdoba prospektu, ale hlavní prodejní materiál. Tady je, jak je naplánovat, aby posloužily od banky až po podpis rezervační smlouvy.</p>
<h2>Proč na vizualizacích u předprodeje tolik záleží</h2>
<p>Trh s novými byty je silný a kupující jsou zvyklí kupovat „z plánu“. Podle analýzy společností Central Group, Skanska Residential a Trigema se v Praze v roce 2025 prodalo rekordních 7 800 nových bytů (<a href="https://www.ceskenoviny.cz/zpravy/2811833" target="_blank" rel="noopener">ČTK, České noviny</a>) a ceny v prvním čtvrtletí 2026 poprvé překonaly 180 tisíc korun za metr čtvereční (<a href="https://www.seznamzpravy.cz/clanek/ekonomika-byznys-reality-vetsi-prazske-byty-prestavaji-rychle-zdrazovat-trh-uz-na-ne-nema-304571" target="_blank" rel="noopener">Seznam Zprávy</a>). Při takových cenách kupující porovnává pečlivě a projekt, který nevypadá věrohodně, prostě přeskočí.</p>
<p>Malý developer přitom nemá showroom ani vzorový byt jako velké firmy. Vizualizace musí ukázat totéž: jak dům zapadá do ulice, kam svítí slunce, jak působí materiály a jak se v bytě bude žít.</p>
{{FOTO:2026_Oikoi_Barrandov_EXT_08|Barrandov pro Oikoi: pohled z parku ukazuje vztah domu k okolí;;2026_Oikoi_Kreslice_EXT_02|Křeslice pro Oikoi: atmosféra místa prodává stejně jako dispozice}}
<h2>Kolik vizualizací projekt potřebuje</h2>
<p>Z naší praxe u bytových domů s 5 až 40 byty funguje tato základní sada:</p>
<ul>
<li><b>Hlavní pohled z ulice.</b> Obrázek na úvod webu, do inzerátu a na banner. Musí být nejlepší a nejpravdivější.</li>
<li><b>Pohled od zahrady nebo dvora.</b> Ukáže terasy, předzahrádky a soukromí, které kupující hledají.</li>
<li><b>Nadhled nebo zákres do okolí.</b> Odpoví na otázku „kde to vlastně je“. Pro venkovské a příměstské projekty často rozhoduje (viz <a href="/fotozakres-stavby">fotozákres stavby</a>).</li>
<li><b>Večerní nebo sezónní atmosféra.</b> Volitelná, ale silná do sociálních sítí a do prodejní kampaně.</li>
<li><b>2 až 4 interiéry.</b> Obývací pokoj s kuchyní typického bytu 2+kk, ložnice a případně koupelna nebo terasa. Více v článku <a href="/interierove-vizualizace-bytu-pro-prodej">interiérové vizualizace bytů na prodej</a>.</li>
</ul>
<p>Zaměřte se na byty, které tvoří většinu nabídky. V Praze tvořily byty 2+kk a 1+kk ve druhém čtvrtletí 2026 dohromady téměř tři čtvrtiny prodejů (<a href="https://www.newstream.cz/reality/garsonka-jako-luxus-metr-nejmensich-bytu-v-praze-uz-stoji-pres-206-tisic" target="_blank" rel="noopener">Newstream</a>), proto obvykle doporučujeme začít interiérem typického 2+kk.</p>
<h2>Kdy vizualizace objednat</h2>
<ol>
<li><b>Architektonická studie a jednání s bankou.</b> Stačí 1 až 2 rychlejší pohledy, které vysvětlí koncept. Banka i partneři potřebují rozumět, co se staví.</li>
<li><b>Projednání s obcí a sousedy.</b> Zákres do fotografie místa ukáže měřítko stavby věrně. Podrobněji v článku <a href="/vizualizace-pro-projednani-zameru">vizualizace pro projednání záměru</a>.</li>
<li><b>Předprodej.</b> Finální sada ve vysokém rozlišení: exteriéry, interiéry, případně <a href="/virtualni-prohlidka-360">virtuální prohlídka 360°</a>. Objednávejte ji, až jsou ustálené materiály fasády, okna a zábradlí, jinak budete scény předělávat.</li>
<li><b>Prodej po dokončení hrubé stavby.</b> Doplnění o pohledy na konkrétní byty nebo <a href="/virtualni-staging">virtuální staging</a> hotových prázdných bytů.</li>
</ol>
{{FOTO:2026_LivingSolutions_Kosicka_INT_01|Košická Courtyard pro Living Solutions: interiér typického bytu;;2026_LivingSolutions_Vinohrady_INT_02|Byt na Vinohradech: světlo a materiály, podle kterých si klient vybere}}
<h2>Jak z vizualizací dostat co nejvíc</h2>
<ul>
<li><b>Jedna sada, mnoho použití.</b> Stejné obrázky poslouží pro web projektu, realitní portály, banner na plotě staveniště, tištěný leták i sociální sítě. Při zadání řekněte, kde všude je chcete použít, a dostanete správné formáty.</li>
<li><b>Pravdivost před efektem.</b> Kupující si dům po dokončení porovná s obrázkem. Nepřidávejte stromy, které nebudou, ani výhledy, které soused zastaví. Věrná vizualizace chrání vaši pověst i před reklamacemi.</li>
<li><b>Konzistentní světlo a nálada.</b> Celá sada má působit jako jeden projekt, ne jako koláž od různých autorů.</li>
<li><b>Lidé a život.</b> Postavy, kola a kavárna v parteru ukážou, pro koho dům je. U projektu <a href="/projekty/nymburk">Nymburk</a> pro Archum stojí atmosféra ulice v centru celé prezentace.</li>
</ul>
<h2>Co si připravit, než napíšete o nabídku</h2>
<ul>
<li>výkresy nebo 3D model a situaci s okolím,</li>
<li>materiály fasády, oken, zábradlí a střechy (stačí odkazy nebo vzorník),</li>
<li>fotky pozemku a okolí, případně z dronu,</li>
<li>seznam pohledů a k čemu budou sloužit,</li>
<li>termín spuštění předprodeje.</li>
</ul>
<p>S těmito podklady připravíme přesnou nabídku. Orientační ceny a co je ovlivňuje najdete v článku <a href="/kolik-stoji-3d-vizualizace">kolik stojí 3D vizualizace</a> a průběh spolupráce v článku <a href="/jak-probiha-tvorba-3d-vizualizace">jak probíhá tvorba 3D vizualizace</a>.</p>`
},
{
slug: "interierove-vizualizace-bytu-pro-prodej",
date: "2026-11-30",
title: "Interiérové vizualizace bytů na prodej: které místnosti ukázat a jak je zařídit",
seo: "Interiérové vizualizace bytů pro developery: co ukázat",
desc: "Které místnosti v novém bytě vizualizovat, jak vybrat vybavení, standard a světlo, aby obrázky prodávaly a zároveň odpovídaly skutečnosti. Rady z praxe pro developery.",
img: "work:2025_Corradini_Milano_INT_07",
tags: ["Developeři", "Interiéry"],
faq: [
  ["Které místnosti v bytě vizualizovat jako první?", "Obývací pokoj s kuchyní. Je to největší prostor, kde se rozhoduje o pocitu z bytu. Následuje ložnice a podle projektu koupelna nebo terasa."],
  ["Má být vybavení na vizualizaci ve standardu, nebo nadstandardu?", "Podlahy, obklady, okna a dveře by měly odpovídat standardu, který kupující dostane. Nábytek a doplňky mohou být nadstandardní, protože si je kupující pořizuje sám. Pod vizualizaci je dobré uvést, že vybavení je ilustrační."],
  ["Kolik interiérů stačí pro dům s 20 byty?", "Obvykle 2 až 4 záběry typických bytů. Kupující si podle nich představí i ostatní byty, zbytek doplní půdorysy a případně virtuální prohlídka."],
],
body: `
<p class="lead">Exteriér přitáhne pozornost, ale byt si lidé kupují podle interiéru. Dobrá interiérová vizualizace ukáže světlo, materiály a velikost prostoru tak, aby si kupující dokázal představit vlastní život. Tady je, jak ji zadat, aby prodávala a zároveň nic neslibovala navíc.</p>
<h2>Které místnosti ukázat</h2>
<ul>
<li><b>Obývací pokoj s kuchyní.</b> Největší a nejdůležitější prostor. Ukáže dispozici, okna a výhled.</li>
<li><b>Ložnice.</b> Klid, textilie, světlo. Funguje dobře jako druhý obrázek v inzerátu.</li>
<li><b>Koupelna.</b> Jen pokud je standard obkladů a zařizovacích předmětů nadprůměrný a chcete ho prodat.</li>
<li><b>Terasa nebo balkon.</b> U bytů s venkovním prostorem často rozhoduje víc než interiér.</li>
</ul>
<p>Vybírejte byty, kterých je v nabídce nejvíc. Malé byty dnes tvoří většinu prodejů: v Praze připadlo ve druhém čtvrtletí 2026 zhruba 44 % prodejů na 2+kk a 29 % na 1+kk (<a href="https://www.newstream.cz/reality/garsonka-jako-luxus-metr-nejmensich-bytu-v-praze-uz-stoji-pres-206-tisic" target="_blank" rel="noopener">Newstream, podle analýzy Central Group, Trigemy a Skanska Residential</a>). Vizualizace typického 2+kk proto osloví nejvíc kupujících.</p>
{{FOTO:2026_LivingSolutions_Kosicka_INT_01|Košická Courtyard: ložnice s přírodními materiály;;2026_LivingSolutions_Vinohrady_INT_02|Byt na Vinohradech: vysoké stropy a světlo činžovního domu}}
<h2>Standard, nebo nadstandard?</h2>
<p>Tady se dělá nejvíc chyb. Kupující si obrázek uloží a po předání bytu ho porovná se skutečností. Z naší zkušenosti platí jednoduché pravidlo:</p>
<ul>
<li><b>Pevné prvky podle standardu:</b> podlahy, obklady, okna, dveře, vypínače, radiátory, výška stropu. To kupující skutečně dostane.</li>
<li><b>Vybavení může být hezčí:</b> nábytek, svítidla, textilie a doplňky si kupující pořizuje sám. Pod obrázek uveďte „vybavení je ilustrační“.</li>
<li><b>Nadstandard ukažte zvlášť:</b> pokud nabízíte příplatkové varianty, udělejte druhou verzi stejného záběru. Kupující vidí rozdíl a snáz se rozhodne připlatit.</li>
</ul>
<h2>Světlo a měřítko</h2>
<ul>
<li><b>Skutečná orientace ke světu.</b> Slunce ve vizualizaci má svítit z té strany, odkud bude svítit v reálu. Kupující to ověří, až přijde na stavbu.</li>
<li><b>Výhled z okna.</b> Raději věrný zákres skutečného okolí než vymyšlený park.</li>
<li><b>Objektiv jako fotograf.</b> Široký úhel pomáhá ukázat celý prostor, ale nesmí byt uměle zvětšit. Držíme se ohniskových vzdáleností, které používají fotografové interiérů.</li>
<li><b>Lidé v měřítku.</b> Postava u stolu nebo u okna dá prostoru měřítko a příběh.</li>
</ul>
{{FOTO:2023_Archivisual_CarneaInterior_INT_16|Carnea: interiér jako příběh pro konkrétního obyvatele;;2023_Archivisual_CarneaInterior_INT_29|Carnea: dřevo a tlumené světlo}}
<h2>Pro koho byt zařídit</h2>
<p>Vybavení by mělo odpovídat tomu, kdo byt reálně koupí. Mladý pár v 2+kk potřebuje jiný příběh než rodina v 4+kk nebo investor, který bude byt pronajímat. U projektu <a href="/projekty/carnea-interiery">Carnea</a> jsme každému bytu dali vlastní charakter, od ateliéru po byt plný zeleně, aby se v nich poznaly různé skupiny kupujících.</p>
<h2>Co dál, když byty už stojí</h2>
<p>Po dokončení hrubé stavby nebo po kolaudaci se hodí <a href="/virtualni-staging">virtuální staging</a>: do fotografie prázdného bytu doplníme nábytek. Pro dálkové zájemce pak funguje <a href="/virtualni-prohlidka-360">virtuální prohlídka 360°</a>. Ukázky interiérů najdete v <a href="/portfolio">portfoliu</a> a v projektech <a href="/projekty/kosicka">Košická</a>, <a href="/projekty/byt-na-vinohradech">Byt na Vinohradech</a> a <a href="/projekty/krizikova-b11">Křižíkova B11</a>.</p>`
},
{
slug: "vizualizace-pro-projednani-zameru",
date: "2026-11-30",
title: "Vizualizace a fotozákres pro projednání záměru s obcí a sousedy",
seo: "Vizualizace a fotozákres pro projednání stavby s obcí",
desc: "Jak vizualizace a zákres do fotografie pomáhají vysvětlit stavbu obci, sousedům a úřadům. Co ukázat, jak zůstat věrohodný a kdy je připravit. Pro malé developery.",
img: "work:2025_Archum_CimiceDrahan_EXT_01_v03",
tags: ["Developeři", "Fotozákres"],
faq: [
  ["Jsou vizualizace povinnou součástí žádosti o povolení stavby?", "Co musí dokumentace pro povolení záměru obsahovat, stanoví projektant podle stavebního zákona a prováděcích předpisů. Vizualizace a fotozákres slouží hlavně k vysvětlení stavby obci, sousedům a dotčeným orgánům. Konkrétní požadavky vždy ověřte u svého projektanta a stavebního úřadu."],
  ["Jaký je rozdíl mezi vizualizací a fotozákresem?", "Vizualizace je celý obraz vytvořený ve 3D. Fotozákres vkládá model stavby do skutečné fotografie místa, takže věrně ukazuje měřítko a vztah k okolí. Pro projednání se sousedy bývá fotozákres přesvědčivější."],
  ["Z jakých míst zákres udělat?", "Z míst, odkud stavbu lidé opravdu uvidí: z ulice, od sousedních domů, z náměstí nebo z vyhlídky. Nadhled z dronu pomůže ukázat celek, ale nenahradí pohled z očí chodce."],
],
body: `
<p class="lead">Malý developerský projekt často nestojí na technice, ale na lidech: na zastupitelstvu obce, na sousedech a na tom, jestli stavbě rozumějí. Dobře zvolená vizualizace nebo zákres do fotografie místa umí odpovědět na otázky, které by jinak skončily námitkami.</p>
<h2>Proč obrázek pomáhá víc než výkres</h2>
<p>Výkresy čtou projektanti a úředníci. Sousedé a zastupitelé se ptají jinak: Jak vysoký ten dům bude? Uvidím ho z okna? Zmizí stromy? Kolik tu bude aut? Na takové otázky odpovídá obraz z místa, kde člověk stojí, rychleji než řez nebo pohled.</p>
<p>Od 1. července 2024 platí nový stavební zákon č. 283/2021 Sb. a povolování se postupně převádí do digitální podoby přes Portál stavebníka (<a href="https://www.estav.cz/cz/12562.novy-stavebni-zakon-co-je-a-neni-potreba-k-zadosti-o-stavebni-povoleni-jak-na-zahajeni-rizeni-o-povoleni-zameru-dle-noveho-zakona" target="_blank" rel="noopener">ESTAV.cz</a>). Co přesně musí obsahovat dokumentace pro povolení záměru, řeší projektant podle prováděcích předpisů. Vizualizace a fotozákres jsou především nástroj komunikace, který pomáhá ještě před podáním žádosti i během projednání.</p>
{{FOTO:2026_Archivisual_Zvonkova_EXT_02|Srdcovka Zvonková: zákres domů do leteckého snímku pozemku;;2026_Archivisual_Zvonkova_EXT_04|Stejný projekt v nadhledu, který ukazuje zapojení do krajiny}}
<h2>Co ukázat</h2>
<ul>
<li><b>Pohled z ulice ve výšce očí.</b> Ukáže, jak stavba působí na chodce a na sousedy. Nejdůležitější obrázek pro projednání.</li>
<li><b>Pohled od nejbližších sousedů.</b> Pokud víte, odkud přijdou námitky, odpovězte na ně předem věrným obrázkem.</li>
<li><b>Nadhled nebo zákres do letecké fotky.</b> Celkový kontext: zeleň, cesty, parkování, napojení na okolí.</li>
<li><b>Zeleň a veřejný prostor.</b> Stromy, chodníky, místa k sezení. Často to, co obec zajímá nejvíc.</li>
</ul>
<h2>Věrohodnost je víc než krása</h2>
<p>Obrázek pro projednání musí obstát při kontrole. Proto:</p>
<ul>
<li>model vkládáme do skutečné fotografie nebo do přesně zaměřeného okolí,</li>
<li>zeleň kreslíme v reálné velikosti, ne tu, kterou budou mít stromy za 30 let,</li>
<li>neschováváme parkování, sloupy ani sousední domy,</li>
<li>u každého obrázku umíme doložit, odkud a jakým objektivem je pohled vytvořený.</li>
</ul>
<p>Přikrášlený obrázek, který neodpovídá skutečnosti, se při projednání obrátí proti vám. Věrný zákres naopak buduje důvěru, na které stojí další jednání.</p>
{{FOTO:2026_Krupa_KlinikaZasov_EXT_03|Klinika Zásov: stejný pohled z ulice v různém počasí;;2025_Krupa_Zbuzany_EXT_05|Škola Zbuzany: veřejný prostor a zeleň, které obec zajímají}}
<h2>Příklad: urbanistická studie Čimice – Drahaň</h2>
<p>Pro studii proměny Čimic v Praze 8 jsme připravili vizualizace ulic, náměstí a parku ve více denních dobách a počasí. Studii představila veřejnosti výstava v obchodním centru Draháň (<a href="https://prahatv.eu/zprava/vystava-urbanisticke-studie-predstavuje-promenu-cimic/" target="_blank" rel="noopener">Praha TV</a>). Ukázky najdete na stránce <a href="/projekty/cimice-drahan">projektu Čimice – Drahaň</a>.</p>
<h2>Kdy zákres připravit</h2>
<ol>
<li><b>Před prvním jednáním s obcí.</b> Jeden až dva zákresy z ulice stačí, aby se mluvilo o stejné věci.</li>
<li><b>Před veřejným projednáním nebo setkáním se sousedy.</b> Doplňte pohledy z míst, odkud přicházejí otázky.</li>
<li><b>Po úpravách projektu.</b> Když na připomínky reagujete změnou, ukažte ji stejným pohledem. Srovnání „předtím a potom“ je silný argument.</li>
</ol>
<p>Jak zákres vzniká, popisujeme v článku <a href="/fotozakres-stavby">fotozákres stavby</a>. Pokud chystáte předprodej, navazuje článek <a href="/vizualizace-pro-predprodej-bytu">vizualizace pro předprodej bytů</a>.</p>`
},
];
