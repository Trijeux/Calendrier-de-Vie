// Exporte tout le planning (jours + échéances) au format "calendrier-renarde"
// pour l'autre appli de l'utilisateur.
// Usage : node outils/export-renarde.js <fichier-sortie.json>
// Les id sont stables : un événement inchangé garde son id et son updatedAt,
// un événement disparu passe dans "deleted". L'état est gardé dans outils/renarde-etat.json.
const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const { chromium } = require("playwright");

const RACINE = path.join(__dirname, "..");
const ETAT = path.join(__dirname, "renarde-etat.json");
const sortie = process.argv[2] || path.join(RACINE, "calendrier-renarde.json");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };

(async () => {
  const serveur = http.createServer((req, res) => {
    const f = path.join(RACINE, decodeURIComponent(req.url.split("?")[0]).replace(/^\/$/, "/index.html"));
    if (!f.startsWith(RACINE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  }).listen(0);
  const port = serveur.address().port;
  const nav = await chromium.launch();
  const page = await (await nav.newContext({ serviceWorkers: "block" })).newPage();
  await page.goto(`http://localhost:${port}/index.html`);
  await page.waitForFunction(() => !!window.CDV_JOURNEE);

  const brut = await page.evaluate(() => {
    const P = window.PLANNING;
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const [y, m, j] = P.DEBUT_ANNEE.split("-").map(Number);
    const out = [];
    for (let d = new Date(y, m - 1, j); iso(d) < P.FIN_ANNEE; d.setDate(d.getDate() + 1)) {
      const s = iso(d);
      const jr = window.CDV_JOURNEE(s);
      (jr.blocs || []).forEach((b, i) => out.push({ type: "bloc", date: s, ...b, notesJour: i === 0 ? jr.notes || [] : [] }));
    }
    P.ECHEANCES.forEach((e) => out.push({ type: "echeance", ...e }));
    return { evts: out, cats: P.CATEGORIES };
  });
  await nav.close();
  serveur.close();

  const hh = (h) => (/^\d\d:\d\d$/.test(h || "") ? h : null);
  const fmt = (h) => { const [a, b] = h.split(":"); return `${Number(a)}h${b === "00" ? "" : b}`; };
  const label = (c) => (brut.cats[c] ? brut.cats[c].label : c);
  const vus = {};
  const evenements = brut.evts.map((e) => {
    const time = hh(e.debut != null ? e.debut : e.heure);
    const notes = [];
    if (e.type === "echeance") {
      notes.push("Échéance");
      if (e.heure && !time) notes.push(e.heure);
    } else {
      if (time && hh(e.fin)) notes.push(`${fmt(time)} – ${fmt(e.fin)}`);
      else if (!time && hh(e.fin)) notes.push(`Avant ${fmt(e.fin)}`);
      else if (!time && e.debut) notes.push(e.debut.charAt(0).toUpperCase() + e.debut.slice(1));
    }
    if (e.lieu) notes.push(`Lieu : ${e.lieu}`);
    if (e.note) notes.push(e.note);
    if (e.type === "bloc") e.notesJour.forEach((n) => notes.push(n));
    notes.push(label(e.cat));
    const title = (e.type === "echeance" ? "⚑ " : "") + e.titre + (e.a_confirmer ? " (à confirmer)" : "");
    const cle = `${e.type}|${e.date}|${e.debut != null ? e.debut : e.heure}|${e.titre}`;
    vus[cle] = (vus[cle] || 0) + 1;
    const id = "cdv-" + crypto.createHash("sha1").update(cle + "|" + vus[cle]).digest("hex").slice(0, 16);
    return { id, date: e.date, time, title, notes: notes.join(" · "), category: "perso" };
  });

  const ancien = fs.existsSync(ETAT) ? JSON.parse(fs.readFileSync(ETAT, "utf8")) : { events: {}, deleted: {} };
  const maintenant = Date.now();
  const nouveau = { events: {}, deleted: { ...ancien.deleted } };
  const events = evenements.sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))).map((e) => {
    const empreinte = crypto.createHash("sha1").update(JSON.stringify(e)).digest("hex");
    const a = ancien.events[e.id];
    const updatedAt = a && a.empreinte === empreinte ? a.updatedAt : maintenant;
    nouveau.events[e.id] = { empreinte, updatedAt };
    delete nouveau.deleted[e.id];
    return { ...e, reminder: null, repeat: "none", weekdays: [], until: null, alarm: false,
      alarmSoundAndroid: null, alarmSoundPc: null, alarmMediaAndroid: null, alarmMediaPc: null, updatedAt };
  });
  Object.keys(ancien.events).forEach((id) => { if (!nouveau.events[id]) nouveau.deleted[id] = maintenant; });

  fs.writeFileSync(sortie, JSON.stringify({ format: "calendrier-renarde", version: 1, events, deleted: nouveau.deleted }, null, 4));
  fs.writeFileSync(ETAT, JSON.stringify(nouveau, null, 1));
  console.log(`${events.length} événements, ${Object.keys(nouveau.deleted).length} supprimés -> ${sortie}`);
})();
