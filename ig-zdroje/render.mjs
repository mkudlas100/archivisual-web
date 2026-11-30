import puppeteer from "puppeteer-core"; import fs from "node:fs";
const P=new URL("../photos/",import.meta.url).pathname, tpl=fs.readFileSync(new URL("tpl.html",import.meta.url),"utf8");
const logoW=fs.readFileSync(new URL("logo-w.svg",import.meta.url),"utf8"), logoD=fs.readFileSync(new URL("logo-d.svg",import.meta.url),"utf8");
const HERE=new URL(".",import.meta.url).pathname; fs.mkdirSync(HERE+"out",{recursive:true});
const posts=JSON.parse(fs.readFileSync(new URL("posts.json",import.meta.url),"utf8"));
const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--allow-file-access-from-files"]});
const p=await b.newPage();await p.setViewport({width:1080,height:1350});
for(const post of posts){ let i=0;
 for(const s of post.slides){ i++;
  let body;
  if(s.type==="cover") body=`<div class="cover"><img class="bg" src="file://${P}${s.img}.webp" style="object-position:${s.pos||"50% 50%"}"><div class="logo">${logoW}</div><div class="txt"><div class="kick">${s.kick}</div><h1>${s.title}</h1>${s.sub?`<p class="sub">${s.sub}</p>`:""}</div></div>`;
  else if(s.type==="inner") body=`<div class="inner"><img src="file://${P}${s.img}.webp"><p class="cap">${s.cap}${s.small?`<small>${s.small}</small>`:""}</p><div class="lg">${logoD}</div><div class="site">archivisual.cz</div></div>`;
  else body=`<div class="cta"><div class="logo" style="position:static;width:260px">${logoW}</div><div><h2>${s.title}</h2><p>${s.text}</p><span class="pill">archivisual.cz</span></div></div>`;
  fs.writeFileSync(HERE+"_t.html",tpl.replace("__BODY__",body));
  await p.goto("file://"+HERE+"_t.html",{waitUntil:"networkidle0"}); await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:HERE+`out/${post.id}-${String(i).padStart(2,"0")}.jpg`,type:"jpeg",quality:92});
 }}
await b.close();
