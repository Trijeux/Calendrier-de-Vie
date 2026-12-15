// Exporte tout le planning (jours + échéances) au format "calendrier-renarde"
// pour l'autre appli de l'utilisateur.
// Usage : node outils/export-renarde.js <fichier-sortie.json> [dernier-fichier-de-l-utilisateur.json]
// Si on donne le dernier fichier exporté par l'utilisateur, ses propres événements (id hors "cdv-")
// et ses suppressions sont recopiés tels quels.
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
  // Doublons : une échéance qui a déjà son créneau le même jour (même heure ou sans heure,
  // et un mot important en commun) n'est pas exportée (l'utilisateur les supprime à la main).
  const VIDES = new Set(["avant", "groupe", "projet", "profs", "distance"]);
  const mots = (t) => new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((m) => m.length >= 5 && !VIDES.has(m)));
  const blocsDu = {};
  brut.evts.filter((e) => e.type === "bloc").forEach((b) => { (blocsDu[b.date] = blocsDu[b.date] || []).push(b); });
  const doublon = (e) => (blocsDu[e.date] || []).some((b) => {
    const h = hh(e.heure);
    const memeHeure = !h || !hh(b.debut) || h === b.debut || h === b.fin;
    const mb = mots(b.titre);
    return memeHeure && [...mots(e.titre)].some((m) => mb.has(m));
  });
  // Réglages voulus par l'utilisateur (vus dans son fichier du 15/12) :
  // travail = tout sauf la vie perso et le repos ; rappel à l'heure (0) partout ;
  // alarme pour ce qui se fait avec d'autres à heure fixe (stand-up, playtest, review, cours, réunion, présentation).
  const categorie = (c) => (c === "vie" || c === "repos" ? "perso" : "travail");
  const ALARME = /stand-up|playtest|review|r[ée]union|pr[ée]sentation|suivi/i;
  const alarme = (e) => e.type === "bloc" && !!hh(e.debut) && (e.cat === "cours" || ALARME.test(e.titre)) && !/rendu|build/i.test(e.titre);
  const ignores = brut.evts.filter((e) => e.type === "echeance" && doublon(e));
  console.log("Échéances en doublon non exportées :\n" + ignores.map((e) => `  ${e.date} ${e.titre}`).join("\n"));
  const vus = {};
  const evenements = brut.evts.filter((e) => !ignores.includes(e)).map((e) => {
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
    return { id, date: e.date, time, title, notes: notes.join(" · "), category: categorie(e.cat), reminder: 0, alarm: alarme(e) };
  });

  // Regroupement en répétitions hebdomadaires : un même créneau (même titre, heure, notes, réglages)
  // qui revient les mêmes jours plusieurs semaines de suite devient un seul événement
  // repeat "weekly" (weekdays : 1 = lundi … 7 = dimanche ; until = dernière date incluse ;
  // skipped = jours sautés). Format décrit dans outils/FORMAT_JSON-renarde.md.
  // Si la série aurait plus de jours sautés que de vrais jours, on coupe en séries de semaines identiques.
  const jourDe = (s) => { const [y, m, j] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, j)); };
  const jourIso = (s) => jourDe(s).getUTCDay() || 7;
  const isoDe = (t) => new Date(t).toISOString().slice(0, 10);
  const semaineNo = (s) => Math.floor((jourDe(s).getTime() / 86400000 + 3) / 7); // semaines du lundi
  const parCle = {};
  evenements.forEach((e) => {
    const cle = JSON.stringify([e.title, e.time, e.notes, e.category, e.reminder, e.alarm]);
    (parCle[cle] = parCle[cle] || []).push(e);
  });
  const series = [];
  const serieId = (premier) => "cdv-" + crypto.createHash("sha1").update("serie|" + premier.id).digest("hex").slice(0, 16);
  Object.values(parCle).forEach((liste) => {
    // 1) Une seule série avec jours sautés, si elle est assez dense.
    if (liste.length >= 2) {
      const tri = [...liste].sort((x, y) => x.date.localeCompare(y.date));
      const jours = [...new Set(tri.map((e) => jourIso(e.date)))].sort((x, y) => x - y);
      const presents = new Set(tri.map((e) => e.date));
      const skipped = [];
      for (let t = jourDe(tri[0].date).getTime(); t <= jourDe(tri[tri.length - 1].date).getTime(); t += 86400000) {
        const d = isoDe(t);
        if (jours.includes(jourIso(d)) && !presents.has(d)) skipped.push(d);
      }
      if (skipped.length <= tri.length) {
        series.push({ ...tri[0], id: serieId(tri[0]), repeat: "weekly", weekdays: jours, until: tri[tri.length - 1].date, skipped });
        return;
      }
    }
    // 2) Sinon : séries de semaines consécutives identiques.
    const semaines = new Map();
    liste.forEach((e) => {
      const n = semaineNo(e.date);
      if (!semaines.has(n)) semaines.set(n, []);
      semaines.get(n).push(e);
    });
    const nums = [...semaines.keys()].sort((x, y) => x - y);
    const sig = (n) => semaines.get(n).map((e) => jourIso(e.date)).sort().join(",");
    let run = [];
    const fermer = () => {
      if (!run.length) return;
      const tous = run.flatMap((n) => semaines.get(n)).sort((x, y) => x.date.localeCompare(y.date));
      const premier = tous[0];
      if (tous.length === 1) series.push({ ...premier, repeat: "none", weekdays: [], until: null, skipped: [] });
      else {
        const weekdays = sig(run[0]).split(",").map(Number);
        series.push({ ...premier, id: serieId(premier), repeat: "weekly", weekdays, until: tous[tous.length - 1].date, skipped: [] });
      }
      run = [];
    };
    nums.forEach((n) => {
      if (run.length && (n !== run[run.length - 1] + 1 || sig(n) !== sig(run[0]))) fermer();
      run.push(n);
    });
    fermer();
  });

  const ancien = fs.existsSync(ETAT) ? JSON.parse(fs.readFileSync(ETAT, "utf8")) : { events: {}, deleted: {} };
  const maintenant = Date.now();
  const nouveau = { events: {}, deleted: { ...ancien.deleted } };
  const events = series.sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))).map((e) => {
    const empreinte = crypto.createHash("sha1").update(JSON.stringify(e)).digest("hex");
    const a = ancien.events[e.id];
    const updatedAt = a && a.empreinte === empreinte ? a.updatedAt : maintenant;
    nouveau.events[e.id] = { empreinte, updatedAt };
    delete nouveau.deleted[e.id];
    return { id: e.id, date: e.date, time: e.time, title: e.title, notes: e.notes, category: e.category,
      reminder: e.reminder, repeat: e.repeat, weekdays: e.weekdays, until: e.until, skipped: e.skipped, alarm: e.alarm,
      alarmSoundAndroid: null, alarmSoundPc: null, alarmMediaAndroid: null, alarmMediaPc: null, updatedAt };
  });
  Object.keys(ancien.events).forEach((id) => { if (!nouveau.events[id]) nouveau.deleted[id] = maintenant; });

  const deleted = { ...nouveau.deleted };
  if (process.argv[3]) {
    const u = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
    (u.events || []).filter((e) => !String(e.id).startsWith("cdv-")).forEach((e) => events.push(e));
    Object.entries(u.deleted || {}).forEach(([id, t]) => { if (!nouveau.events[id] && !(id in deleted)) deleted[id] = t; });
  }
  fs.writeFileSync(sortie, JSON.stringify({ format: "calendrier-renarde", version: 1, events, deleted }, null, 4));
  fs.writeFileSync(ETAT, JSON.stringify(nouveau, null, 1));
  console.log(`${events.length} événements, ${Object.keys(nouveau.deleted).length} supprimés -> ${sortie}`);
})();
