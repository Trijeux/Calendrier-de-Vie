// =====================================================================
//  Données du planning. C'est le seul fichier à modifier pour changer
//  les dates : le reste de l'appli se met à jour tout seul.
//  Dates au format AAAA-MM-JJ.
// =====================================================================

const CATEGORIES = {
  jeu:      { label: "Projet bachelor (jeu)", color: "jeu" },
  memoire:  { label: "Mémoire",               color: "memoire" },
  groupe:   { label: "Projet commun (groupe)",      color: "groupe" },
  perso:    { label: "Projets perso",         color: "perso" },
  cours:    { label: "Cours",                 color: "cours" },
  tampon:   { label: "Tampon imprévus",       color: "tampon" },
  vie:      { label: "Vie perso",             color: "vie" },
  repos:    { label: "Repos",                 color: "repos" },
};

// ---------------------------------------------------------------------
//  Semaine type. 1 = lundi ... 6 = samedi, 0 = dimanche.
//  "focus" sur le mercredi matin = la priorité de la semaine (voir SEMAINES).
// ---------------------------------------------------------------------
const SEMAINE_TYPE = {
  1: [
    { debut: "09:30", fin: "10:00", cat: "jeu",     titre: "Projet bachelor (jeu)" },
    { debut: "10:00", fin: "10:15", cat: "groupe",  titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "12:00", cat: "jeu",     titre: "Projet bachelor (jeu)" },
    { debut: "14:00", fin: "16:30", cat: "groupe",  titre: "Projet commun : travail solo (avant le build de mardi)" },
  ],
  2: [
    { debut: "09:30", fin: "10:00", cat: "memoire", titre: "Mémoire" },
    { debut: "10:00", fin: "10:15", cat: "groupe",  titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "12:00", cat: "memoire", titre: "Mémoire" },
    { debut: "14:00", fin: "16:30", cat: "memoire", titre: "Mémoire" },
  ],
  3: [
    { debut: "09:30", fin: "10:00", cat: "focus",   titre: "Priorité de la semaine" },
    { debut: "10:00", fin: "10:15", cat: "groupe",  titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "11:00", cat: "groupe",  titre: "Playtest avec les artistes" },
    { debut: "11:00", fin: "12:00", cat: "focus",   titre: "Priorité de la semaine" },
    { debut: "14:00", fin: "16:30", cat: "tampon",  titre: "Tampon imprévus, sinon projets perso (2h)" },
  ],
  4: [
    { debut: "09:30", fin: "12:00", cat: "groupe",  titre: "Projet commun : discussions et décisions avec le groupe" },
    { debut: "14:00", fin: "16:30", cat: "groupe",  titre: "Projet commun : discussions et décisions avec le groupe" },
  ],
  5: [
    { debut: "09:30", fin: "11:30", cat: "perso",   titre: "Projets perso (2h)" },
  ],
  6: [
    { debut: "matin",   cat: "vie", titre: "Courses" },
    { debut: "après-midi", cat: "vie", titre: "Tâches ménagères" },
  ],
  0: [
    { debut: "libre", cat: "repos", titre: "Journée libre (2h de perso en option)" },
  ],
};

// Vendredis avec cours de Spé : la journée devient "Cours" et, pour garder
// les 4h de perso sans ajouter d'heures, le mardi après-midi passe en perso.
const VENDREDIS_SPE = [
  ["2026-11-06", "Cours de Spé 1/9"],
  ["2026-11-13", "Cours de Spé 2/9"],
  ["2026-11-27", "Cours de Spé 4/9 (pas dans le planning officiel, à vérifier)"],
  ["2026-12-04", "Level Design (Spé 5/9), salle Mont Blanc"],
  ["2026-12-11", "Cours de Spé 6/9 (pas dans le planning officiel, à vérifier)"],
  ["2027-02-05", "Cours de Spé 7/9"],
  ["2027-02-12", "Cours de Spé 8/9"],
  ["2027-02-19", "Cours de Spé 9/9"],
];

// Périodes de repos complet (aucun travail affiché).
const REPOS = [
  { du: "2026-12-24", au: "2027-01-02", titre: "Vacances : repos complet" },
  { du: "2027-03-26", au: "2027-03-26", titre: "Férié : Vendredi saint" },
  { du: "2027-03-29", au: "2027-03-29", titre: "Férié : Lundi de Pâques" },
  { du: "2027-05-06", au: "2027-05-06", titre: "Férié : Ascension" },
  { du: "2027-05-17", au: "2027-05-17", titre: "Férié : Lundi de Pentecôte" },
];

// Fermeture de l'école (on peut travailler, mais pas de cours).
const FERMETURES = [
  { du: "2026-12-24", au: "2027-01-08", titre: "École fermée (hiver)" },
  { du: "2027-02-15", au: "2027-02-19", titre: "Semaine summative (période 2) : pas de cours" },
  { du: "2027-05-03", au: "2027-05-07", titre: "Semaine summative (période 3) : pas de cours" },
  { du: "2027-07-19", au: "2027-07-23", titre: "Semaine summative (période 4) : pas de cours" },
];

// ---------------------------------------------------------------------
//  Échéances et rendez-vous. a_confirmer: true = date pas encore sûre.
// ---------------------------------------------------------------------
const ECHEANCES = [
  { date: "2026-11-05", heure: "09:30", cat: "groupe",  titre: "MS1 review : Foundations (groupe)" },
  { date: "2026-11-20", heure: "09:30", cat: "groupe",  titre: "Sprint 3 review (groupe, à distance)", note: "Exceptionnellement un vendredi, pas de cours de Spé ce jour-là." },
  { date: "2026-12-03", heure: "09:30", cat: "groupe",  titre: "Sprint 4 review (groupe, à distance)" },
  { date: "2026-12-22", heure: "14:00", cat: "groupe",  titre: "Build final avant la MS2 review (groupe)" },
  { date: "2026-12-23", heure: "09:30", cat: "groupe",  titre: "Sprint 5 review / MS2 review : PoC / boucle principale (groupe)", note: "Exceptionnellement un mercredi. Le planning école l'indique « Sprint 5 review » à distance (9h30-12h30)." },
  { date: "2026-11-26", heure: "13:30", cat: "perso",   titre: "Présentation des projets perso (Solo Rhyme + jeu de cartes)", lieu: "Salle Leman" },
  { date: "2026-12-17", heure: "09:30", cat: "jeu",     titre: "Rendu du support de présentation Advanced Specialised Project (le jeu)", note: "Échéance notée (sommatif) dans le planning école du 15/12." },
  { date: "2026-12-18", heure: "09:30", cat: "jeu",     titre: "F3 Présentation Advanced Specialised Project (le jeu)", lieu: "Octagone" },
  { date: "2026-12-18", heure: "09:30", cat: "groupe",  titre: "Présentation du Projet commun aux profs du bachelor", a_confirmer: true, note: "N'apparaît plus dans le planning école : ce créneau y est la présentation du jeu." },
  { date: "2026-12-18", heure: "23:59", cat: "jeu",     titre: "F3 Rendu Advanced Specialised Project (le jeu)" },
  { date: "2027-01-13", heure: "13:30", cat: "perso",   titre: "Présentation des projets perso (Solo Rhyme + jeu de cartes)", lieu: "Salle Leman" },
  { date: "2027-01-14", heure: "09:30", cat: "groupe",  titre: "Sprint 6 review (groupe)", lieu: "Petit Muveran" },
  { date: "2027-01-15", heure: "09:30", cat: "memoire", titre: "Rendu du Major Project Proposal (Portfolio Creative Studio 3)" },
  { date: "2027-01-29", heure: "09:30", cat: "memoire", titre: "F1.3 Présentation orale : méthodologie" },
  { date: "2027-02-04", heure: "",      cat: "groupe",  titre: "Sprint 7 review (groupe)" },
  { date: "2027-02-09", heure: "14:00", cat: "groupe",  titre: "Build final avant la MS3 review (groupe)" },
  { date: "2027-02-11", heure: "",      cat: "groupe",  titre: "MS3 review : Vertical Slice (groupe)" },
  { date: "2027-02-18", heure: "23:59", cat: "memoire", titre: "F2.1 Présentation orale : sondages et interviews" },
  { date: "2027-02-25", heure: "",      cat: "groupe",  titre: "Sprint 8 review (groupe)" },
  { date: "2027-02-26", heure: "23:59", cat: "jeu",     titre: "Rendu final Advanced Specialised Project (le jeu)" },
  { date: "2027-03-11", heure: "",      cat: "groupe",  titre: "Sprint 9 review (groupe)" },
  { date: "2027-03-12", heure: "09:30", cat: "cours",   titre: "Cours 6 : soutenance" },
  { date: "2027-03-25", heure: "",      cat: "groupe",  titre: "Sprint 10 review (groupe)" },
  { date: "2027-04-08", heure: "",      cat: "groupe",  titre: "Sprint 11 review (groupe)" },
  { date: "2027-04-13", heure: "14:00", cat: "groupe",  titre: "Build final avant la MS4 review (groupe)" },
  { date: "2027-04-15", heure: "",      cat: "groupe",  titre: "MS4 review : MVP (groupe)" },
  { date: "2027-04-23", heure: "09:30", cat: "memoire", titre: "F2.2 Présentation orale : résultats, analyse et conclusion" },
  { date: "2027-04-29", heure: "",      cat: "groupe",  titre: "Sprint 12 review (groupe)" },
  { date: "2027-04-30", heure: "09:30", cat: "memoire", titre: "F4 Simulation de la soutenance" },
  { date: "2027-05-13", heure: "",      cat: "groupe",  titre: "Sprint 13 review (groupe)" },
  { date: "2027-05-27", heure: "",      cat: "groupe",  titre: "Sprint 14 review (groupe)" },
  { date: "2027-06-10", heure: "",      cat: "groupe",  titre: "Sprint 15 review (groupe)" },
  { date: "2027-06-15", heure: "14:00", cat: "groupe",  titre: "Build final avant la MS5 review (groupe)" },
  { date: "2027-06-17", heure: "",      cat: "groupe",  titre: "MS5 review : Gold (groupe, fin du projet)" },
];

// ---------------------------------------------------------------------
//  Semaines : la priorité et un conseil. Clé = date du lundi.
// ---------------------------------------------------------------------
const SEMAINES = {
  "2026-11-02": { focus: "jeu",     conseil: "Reprise en douceur. Commence à rassembler les sources de l'état de l'art." },
  "2026-11-09": { focus: "memoire", conseil: "Mardi tu donnes ton cours toute la journée : ta partie du sprint doit être finie lundi. Le mémoire n'a que mercredi 11h-12h cette semaine, donc la liste des sources est décalée au 20 novembre. Pas de rattrapage le soir." },
  "2026-11-16": { focus: "perso",   conseil: "Prépare la présentation perso du 26 novembre, sans y passer plus que tes heures perso. Sprint 3 review du groupe vendredi matin, à distance." },
  "2026-11-23": { focus: "jeu",     conseil: "Présentation perso jeudi 13h30. Le reste de la semaine reste normal." },
  "2026-11-30": { focus: "memoire", conseil: "Avance l'état de l'art tranquillement (présentation en janvier). Sprint 4 review du groupe jeudi matin, à distance." },
  "2026-12-07": { focus: "jeu",     conseil: "Prépare la présentation du jeu (support à rendre le 17, présentation le 18). L'état de l'art peut attendre janvier." },
  "2026-12-14": { focus: "jeu",     conseil: "Grosse semaine : support de présentation du jeu à rendre jeudi 9h30, présentation du jeu vendredi à l'Octagone et rendu du jeu vendredi soir. Le groupe entre en stabilisation (STAB) : seulement des corrections, pas de nouvelle feature. Projets perso au strict minimum." },
  "2026-12-21": { focus: "jeu",     conseil: "Fin de la STAB du groupe et review mercredi 23 au matin (Sprint 5 / MS2, à distance selon l'école). Lundi et mardi calmes, puis repos complet dès le 24." },
  "2026-12-28": { focus: "repos",   conseil: "Repos. Rien à faire." },
  "2027-01-04": { focus: "groupe",  conseil: "École fermée, sprint vacances pour le groupe (pas besoin de beaucoup bosser). Priorité au Major Project Proposal." },
  "2027-01-11": { focus: "memoire", conseil: "Présentation perso mercredi 13h30 (dans tes heures perso), Sprint 6 review du groupe jeudi, Proposal vendredi 9h30. Rien d'autre de lourd." },
};

// ---------------------------------------------------------------------
//  Journées particulières (remplacent la semaine type ce jour-là).
// ---------------------------------------------------------------------
const JOURS = {
  "2026-12-07": [
    { debut: "09:30", fin: "10:00", cat: "jeu",    titre: "Projet bachelor (jeu)" },
    { debut: "10:00", fin: "10:15", cat: "groupe", titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "12:00", cat: "jeu",    titre: "Projet bachelor (jeu)" },
    { debut: "14:00", fin: "15:00", cat: "groupe", titre: "Réunion avec Nico (Projet commun)" },
    { debut: "15:00", fin: "16:30", cat: "groupe", titre: "Projet commun : travail solo (avant le build de mardi)" },
  ],
  "2026-12-03": [
    { debut: "09:30", fin: "12:30", cat: "groupe", titre: "Sprint 4 review (à distance, avec les profs)" },
    { debut: "14:00", fin: "16:30", cat: "groupe", titre: "Projet commun : discussions et décisions avec le groupe" },
  ],
  "2026-11-10": [
    { debut: "09:30", fin: "12:30", cat: "cours", titre: "Tu donnes le cours de génération procédurale" },
    { debut: "13:30", fin: "16:30", cat: "cours", titre: "Tu donnes le cours de génération procédurale" },
  ],
  "2026-11-09": [
    { debut: "09:30", fin: "10:00", cat: "jeu",    titre: "Projet bachelor (jeu)" },
    { debut: "10:00", fin: "10:15", cat: "groupe", titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "10:30", cat: "groupe", titre: "Réunion avec les leads du Projet commun (~10 min)" },
    { debut: "10:30", fin: "12:00", cat: "jeu",    titre: "Projet bachelor (jeu)" },
    { debut: "14:00", fin: "16:30", cat: "groupe", titre: "Projet commun : travail solo (avant le build de mardi)" },
  ],
  "2026-11-06": [
    { debut: "09:30", fin: "12:30", cat: "cours", titre: "Cours Proba Stat", lieu: "Octagone" },
    { debut: "13:30", fin: "16:30", cat: "cours", titre: "Suivi", lieu: "Octagone" },
  ],
  "2026-11-05": [
    { debut: "09:30", fin: "12:30", cat: "groupe", titre: "MS1 review (groupe)" },
    { debut: "14:00", fin: "16:30", cat: "repos",  titre: "Pas de groupe cet après-midi : repos, ou un peu de sources pour l'état de l'art si tu en as envie" },
  ],
  "2026-11-26": [
    { debut: "09:30", fin: "12:00", cat: "groupe", titre: "Projet commun : discussions et décisions avec le groupe" },
    { debut: "13:30", fin: "",      cat: "perso",  titre: "Présentation des projets perso", lieu: "Salle Leman" },
  ],
  "2026-11-20": [
    { debut: "09:30", fin: "12:30", cat: "groupe", titre: "Sprint 3 review (à distance) · avec les profs" },
    { debut: "14:00", fin: "16:00", cat: "perso",  titre: "Projets perso (2h)" },
  ],
  "2026-12-17": [
    { debut: "09:30", fin: "",      cat: "jeu",    titre: "Rendu du support de présentation du jeu (avant 9h30)" },
    { debut: "09:30", fin: "12:00", cat: "groupe", titre: "Projet commun : discussions et décisions avec le groupe" },
    { debut: "14:00", fin: "16:30", cat: "groupe", titre: "Projet commun : discussions et décisions avec le groupe" },
  ],
  "2027-01-13": [
    { debut: "09:30", fin: "10:00", cat: "focus",  titre: "Priorité de la semaine" },
    { debut: "10:00", fin: "10:15", cat: "groupe", titre: "Stand-up meeting (max 10h20)" },
    { debut: "10:15", fin: "11:00", cat: "groupe", titre: "Playtest avec les artistes" },
    { debut: "11:00", fin: "12:00", cat: "focus",  titre: "Priorité de la semaine" },
    { debut: "13:30", fin: "14:50", cat: "perso",  titre: "Présentation des projets perso", lieu: "Salle Leman" },
    { debut: "14:50", fin: "16:30", cat: "tampon", titre: "Tampon imprévus" },
  ],
  "2026-12-23": [
    { debut: "09:30", fin: "12:30", cat: "groupe", titre: "Sprint 5 / MS2 review (à distance selon l'école, avec les profs)" },
    { debut: "13:30", fin: "16:30", cat: "groupe", titre: "Projet commun (avec les profs)" },
  ],
  "2027-01-07": [
    { debut: "09:30", fin: "12:00", cat: "groupe", titre: "Groupe : sprint vacances (léger)" },
    { debut: "14:00", fin: "16:30", cat: "groupe", titre: "Groupe : sprint vacances (léger)" },
  ],
  "2026-12-18": [
    { debut: "09:30", fin: "12:30", cat: "jeu",    titre: "Présentation du jeu (Advanced Specialised Project)", lieu: "Octagone" },
    { debut: "13:30", fin: "16:30", cat: "jeu",    titre: "Présentation du jeu (Advanced Specialised Project)", lieu: "Octagone" },
    { debut: "",      fin: "23:59", cat: "jeu",    titre: "Rendu du jeu avant 23h59" },
  ],
  "2027-01-14": [
    { debut: "09:30", fin: "12:30", cat: "groupe", titre: "Sprint 6 review (avec les profs)", lieu: "Petit Muveran" },
    { debut: "13:30", fin: "16:30", cat: "groupe", titre: "Sprint 6 review (avec les profs)", lieu: "Petit Muveran" },
  ],
  "2027-01-15": [
    { debut: "09:30", fin: "",      cat: "memoire", titre: "Rendu du Major Project Proposal" },
  ],
};

// ---------------------------------------------------------------------
//  Tâches concrètes à cocher. "pour" = date visée (avec de la marge),
//  "echeance" = la vraie date limite. L'id ne doit jamais changer
//  (c'est lui qui garde la coche sur le téléphone).
// ---------------------------------------------------------------------
const TACHES = [
  { id: "mem-sources",     cat: "memoire", pour: "2026-11-20", echeance: "2027-01-11", titre: "État de l'art : liste des sources principales" },
  { id: "jeu-demo-17",     cat: "jeu",     pour: "2026-11-23", echeance: "2026-12-17", titre: "Jeu : décider ce que tu montres le 18 décembre" },
  { id: "perso-pres",      cat: "perso",   pour: "2026-11-25", echeance: "2026-11-26", titre: "Préparer la présentation perso (Solo Rhyme + jeu de cartes)" },
  { id: "mem-inspi",       cat: "memoire", pour: "2026-11-27", echeance: "2027-01-11", titre: "État de l'art : inspirations et modèles d'analyse" },
  { id: "mem-jet",         cat: "memoire", pour: "2026-12-11", echeance: "2027-01-11", titre: "État de l'art : premier jet complet" },
  { id: "jeu-version",     cat: "jeu",     pour: "2026-12-09", echeance: "2026-12-18", titre: "Jeu : version présentable" },
  { id: "mem-support",     cat: "memoire", pour: "2027-01-07", echeance: "2027-01-11", titre: "État de l'art : support de présentation" },
  { id: "jeu-support",     cat: "jeu",     pour: "2026-12-15", echeance: "2026-12-17", titre: "Jeu : support de présentation (à rendre jeudi 17 avant 9h30)" },
  { id: "grp-pres-spe",    cat: "groupe",  pour: "2026-12-16", echeance: "2026-12-18", titre: "Préparer la présentation du Projet commun aux profs du bachelor" },
  { id: "jeu-rendu-f3",    cat: "jeu",     pour: "2026-12-18", echeance: "2026-12-18", titre: "Jeu : déposer le rendu F3" },
  { id: "prop-plan",       cat: "memoire", pour: "2027-01-06", echeance: "2027-01-15", titre: "Major Project Proposal : plan" },
  { id: "grp-stab",        cat: "groupe",  pour: "2026-12-22", echeance: "2026-12-23", titre: "Groupe : stabilisation avant la MS2 review" },
  { id: "prop-redac",      cat: "memoire", pour: "2027-01-12", echeance: "2027-01-15", titre: "Major Project Proposal : rédaction" },
  { id: "perso-pres-jan",  cat: "perso",   pour: "2027-01-12", echeance: "2027-01-13", titre: "Préparer la présentation perso de janvier (dans tes heures perso)" },
  { id: "prop-rendu",      cat: "memoire", pour: "2027-01-14", echeance: "2027-01-15", titre: "Major Project Proposal : relecture et rendu" },
];

// ---------------------------------------------------------------------
//  Rappels sans date : affichés tous les jours sur l'écran Aujourd'hui,
//  jusqu'à ce qu'on les retire d'ici.
// ---------------------------------------------------------------------
// "id" permet de les cocher (une fois cochés, ils disparaissent). Ne jamais changer un id.
const RAPPELS = [
  { id: "rap-date-eda",  titre: "Confirmer la date de l'état de l'art", note: "En janvier, date précise à venir. Les tâches ont une limite provisoire au 11 janvier." },
];

// ---------------------------------------------------------------------
//  Conflits à régler : deux choses prévues en même temps. Affichés sur
//  l'écran Aujourd'hui (section Conflits) et sur le jour concerné.
//  On les retire d'ici une fois réglés.
// ---------------------------------------------------------------------
const CONFLITS = [
  { date: "2026-12-23", titre: "Sprint 5 review ou MS2 review ? À distance ou en présentiel ?", detail: "Le planning école met la Sprint 5 review à distance le 23 au matin, ton groupe prévoyait la MS2 en présentiel. Vérifie avec Nicolas Brière." },
  { date: "2026-12-18", titre: "Présentation du jeu (toute la journée, Octagone) et présentation du Projet commun aux profs", detail: "Le planning école ne montre plus que la présentation du jeu ce jour-là. Vérifie si la présentation du Projet commun a toujours lieu le 18." },
  { date: "2027-02-19", titre: "Cours de Spé 9/9 pendant la semaine summative (pas de cours prévu)", detail: "Probablement annulé ou déplacé : à vérifier." },
];

// Fin de l'année scolaire : à partir de cette date, la semaine type ne s'affiche plus
// (jours vides). Pour une nouvelle année, change cette date et les données.
// Début du planning : avant cette date, les jours sont vides.
const DEBUT_ANNEE = "2026-11-05";
const FIN_ANNEE = "2027-07-26";

// Horaires des cours à l'école (cours, reviews de sprint et de milestone).
const HORAIRES_ECOLE = [["09:30", "12:30"], ["13:30", "16:30"]];

// Petit rappel, affiché sur les mardis.
const INFO_MARDI = "Build du groupe à 14h (pour le playtest de demain) : ce qui est important dans le sprint doit être fini avant, donc lundi après-midi ou ce matin au plus tard.";

// Petit rappel, affiché sur les jeudis.
const INFO_JEUDI = "Permanence mémoires 10h-18h (rendez-vous avec le prof possible)";

window.PLANNING = {
  CATEGORIES, SEMAINE_TYPE, VENDREDIS_SPE, REPOS, FERMETURES,
  ECHEANCES, SEMAINES, JOURS, INFO_JEUDI, INFO_MARDI, HORAIRES_ECOLE, FIN_ANNEE, DEBUT_ANNEE, TACHES, RAPPELS, CONFLITS,
};
