// Poptávka z webu → e-mail na kontakt@archivisual.cz přes Resend.
// Přijímá JSON (z JS na webu, i s přílohami v base64) nebo běžný formulář (bez JS, bez příloh).
const TO = "kontakt@archivisual.cz";
const MAX_FILES_BYTES = 3 * 1024 * 1024; // limit těla funkce na Vercelu je 4,5 MB (base64 +33 %)

// Náhodný řetězec od robota: jedno dlouhé „slovo“ bez mezer s mnoha přechody malé→velké písmeno (např. gkWnGLrxVBTxat).
function isGibberish(s) {
  const t = String(s || "").trim();
  if (t.length < 10 || /\s/.test(t)) return false;
  const flips = (t.match(/[a-z][A-Z]/g) || []).length;
  return flips >= 3 && /^[A-Za-z]+$/.test(t);
}

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false, error: "Jen POST" }); }
  const isJson = (req.headers["content-type"] || "").includes("application/json");
  const b = req.body || {};
  const fail = (code, msg) => isJson ? res.status(code).json({ ok: false, error: msg }) : res.redirect(303, "/kontakt?chyba=1#form");

  // Skryté pole proti robotům: prohlížeč ho někdy vyplní sám, proto poptávku neztrácíme, jen označíme.
  const suspect = !!String(b._honey || b._hp_web || "").trim();
  const name = String(b.name || b["Jméno"] || "").trim().slice(0, 200);
  const email = String(b.email || "").trim().slice(0, 200);
  const phone = String(b.phone || b["Telefon"] || "").trim().slice(0, 60);
  const service = String(b.service || b["Služba"] || "").trim().slice(0, 120);
  const message = String(b.message || b["Zpráva"] || "").trim().slice(0, 8000);
  // Doba od načtení stránky do odeslání (posílá jen JS na webu); člověk formulář nevyplní za 3 s.
  const ms = Number(b._ms);
  const fast = Number.isFinite(ms) && ms > 0 && ms < 3000;
  const junkName = isGibberish(name), junkMsg = isGibberish(message);
  // Jistý spam: skryté pole vyplněné A zároveň náhodné znaky nebo bleskové odeslání.
  const spam = suspect && (junkName || junkMsg || fast);
  const flag = !spam && (suspect || junkName || junkMsg);
  console.log("poptavka", JSON.stringify({ json: isJson, suspect, junkName, junkMsg, ms: Number.isFinite(ms) ? Math.round(ms) : null, spam, hasName: !!name, hasEmail: !!email, msgLen: message.length, files: Array.isArray(b.files) ? b.files.length : 0 }));
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) { console.warn("poptavka: chybí údaje"); return fail(400, "Vyplňte jméno, e-mail a zprávu."); }
  if (spam) {
    // Nemailujeme, robot dostane „úspěch“. Obsah zůstane v logu Vercelu pro případnou kontrolu.
    console.warn("poptavka: spam zahozen", JSON.stringify({ name: name.slice(0, 80), email, message: message.slice(0, 200) }));
    return isJson ? res.status(200).json({ ok: true }) : res.redirect(303, "/dekujeme");
  }

  let attachments = [];
  if (Array.isArray(b.files)) {
    let total = 0;
    for (const f of b.files.slice(0, 10)) {
      if (!f || !f.name || !f.content) continue;
      total += Math.floor(String(f.content).length * 3 / 4);
      attachments.push({ filename: String(f.name).slice(0, 150), content: String(f.content) });
    }
    if (total > MAX_FILES_BYTES) return fail(413, "Přílohy mají dohromady přes 3 MB. Pošlete prosím odkaz na úložiště do zprávy.");
  }

  const rows = [["Jméno a firma", name], ["E-mail", email], ["Telefon", phone || "–"], ["Co potřebuje", service || "–"]];
  const html = `<h2 style="font-family:Arial,sans-serif">Nová poptávka z webu archivisual.cz</h2>
<table style="font-family:Arial,sans-serif;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("")}</table>
<p style="font-family:Arial,sans-serif;white-space:pre-wrap;margin-top:16px">${esc(message)}</p>
${attachments.length ? `<p style="font-family:Arial,sans-serif;color:#666">Přílohy: ${attachments.map(a => esc(a.filename)).join(", ")}</p>` : ""}
<p style="font-family:Arial,sans-serif;color:#999;font-size:12px">Odpovědí na tento e-mail píšete přímo zákazníkovi.</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\n" + message;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "Archivisual web <poptavka@archivisual.cz>",
      to: [TO], reply_to: email,
      subject: `${flag ? "[možná spam] " : ""}Archivisual – nová poptávka vizualizace: ${name}${service ? " (" + service + ")" : ""}`,
      html, text, attachments: attachments.length ? attachments : undefined,
    }),
  });
  if (!r.ok) { console.error("Resend", r.status, await r.text()); return fail(502, "E-mail se nepodařilo odeslat. Zkuste to prosím znovu nebo napište na " + TO + "."); }
  console.log("poptavka: odesláno", r.status);
  return isJson ? res.status(200).json({ ok: true }) : res.redirect(303, "/dekujeme");
}
