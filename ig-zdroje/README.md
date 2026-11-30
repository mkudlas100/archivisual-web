# Instagram @archivisual_archviz

- `posts.json` – obsah slidů (cover / inner / cta), `captions.json` – popisky podle id.
- `node ig-zdroje/render.mjs` vykreslí JPG 1080×1350 do `out/` (spouštět ze složky ig-zdroje, potřebuje puppeteer-core a Chrome); hotové soubory patří do `static/ig/<id>-NN.jpg`, na webu jsou na https://www.archivisual.cz/ig/.
- `plan.json` – fronta ke zveřejnění: cas (Europe/Prague), typ CAROUSEL | IMAGE, urls, popisek, alt_text, user_tags, stav ceka | zverejneno | chyba, media_id.
- Pravidla (od majitele): používat jen vizualizace ze složky Foto/top 10, potom interiéry. Bez hashtagů. U projektů Bogle Architects uvést „ve spolupráci s Bogle Architects“. Srdcovka Zvonková = @srdcovkazvonkova (označit). Nikdy Nové Dvory (PDS). Fakta jen ověřená.
