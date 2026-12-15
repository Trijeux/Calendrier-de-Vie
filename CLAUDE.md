# Règles pour Claude

## Le projet
Planning de l'année 2026-2027 d'un étudiant en 3e année de bachelor Game Programming,
sous forme de PWA publiée sur https://trijeux.github.io/Calendrier-de-Vie/ (GitHub Pages, branche `main`, racine).

## Comment travailler
- Réponds en français, simplement et concrètement.
- **Pousse directement sur `main`, sans pull request** (demande explicite de l'utilisateur, 05/11/2026).
- Avant de pousser, vérifie l'appli dans un navigateur à la taille d'un téléphone (aucune erreur console).
- Les dates et le contenu du planning sont tous dans `data.js`. Le reste (`app.js`, `style.css`) ne change que pour une nouvelle fonctionnalité.
- Quand tu changes des fichiers mis en cache, augmente la version `CACHE` dans `sw.js`.
- Les choses sans date (en attente, à ne pas oublier) vont dans `RAPPELS` de `data.js` : elles s'affichent tous les jours sur l'écran Aujourd'hui et dans À faire (section Sans date), et se cochent (donne-leur un `id` qui ne change jamais). Ajoute-en ou retire-en quand l'utilisateur le demande ou quand l'info arrive.
- Deux choses prévues en même temps vont dans `CONFLITS` de `data.js` (section Conflits de l'écran Aujourd'hui). Signale chaque nouveau conflit à l'utilisateur et retire-le une fois réglé.
- `coches.json` est écrit par l'appli (coches de l'utilisateur, via son jeton GitHub) : ne le modifie pas à la main, et fais toujours `git pull` avant de pousser. Le journal des imprévus reste sur le téléphone : l'utilisateur l'envoie dans la conversation.
- Ne change jamais l'`id` d'une tâche existante dans `TACHES` (sinon la coche est perdue sur le téléphone).
- **Export pour l'autre appli de l'utilisateur (format `calendrier-renarde`)** : après chaque changement du planning, lance `node outils/export-renarde.js /mnt/project-files/exports/calendrier-renarde.json /mnt/project-files/exports/dernier-fichier-utilisateur.json`, commite `outils/renarde-etat.json` (il garde les id stables et la liste des supprimés) et envoie le fichier à l'utilisateur pour qu'il l'importe. Quand il envoie un nouveau fichier de son appli, remplace `dernier-fichier-utilisateur.json` par celui-ci (ses propres événements, comme les réveils ou les anniversaires, sont recopiés). Ses réglages : catégorie `travail` sauf vie perso et repos (`perso`), rappel `0` partout, alarme pour ce qui se fait avec d'autres à heure fixe (stand-up, playtest, reviews, cours, réunions, présentations), pas d'échéance en double d'un créneau, et ce qui revient chaque semaine est regroupé en répétition hebdomadaire (`repeat: "weekly"`, `weekdays` 1 = lundi … 7 = dimanche, `until` inclus, `skipped` pour les jours sautés). Format complet de l'appli : `outils/FORMAT_JSON-renarde.md`. Import conseillé : Fusionner.

## Priorités de l'utilisateur
- Il est déjà à la limite : le repos et la marge pour les imprévus passent avant tout.
- Si une semaine est trop chargée, propose d'alléger, jamais d'ajouter des heures. Pas de travail le soir.
- Rappelle les échéances proches quand c'est utile.
- Il envoie des résumés « Calendrier de Vie : point du … » depuis l'onglet Journal : imprévus, nouvelles infos, tâches faites, retards. Mets `data.js` à jour en conséquence.

## Projets
- Priorité 1 (à égalité) : projet bachelor = jeu façon Pokémon Snap (« Advanced Specialised Project ») + mémoire (« Major Project »), et projet de groupe (« Project Commun », sprints de 2 semaines + 1 semaine de stabilisation avant chaque milestone, rendus jeudi ou vendredi).
- Priorité 2 : projets perso (Solo Rhyme + jeu de cartes), présentés chaque mois, minimum 4h par semaine.
- Rendez-vous avec le prof du mémoire : uniquement le jeudi (permanence 10h-18h, visio ou Octagone).

## Semaine type
- Lun-mer : 9h30-12h et 14h-16h30. Lun-mar : stand-up du groupe 10h-10h15 (max 10h20). Mer : pas de stand-up, playtest avec les artistes 10h-11h à la place. Mar 14h : build du groupe (l'important du sprint doit être fini avant, surtout avant une MS review). Mer après-midi : tampon imprévus + 2h de perso.
- Lun après-midi : Projet commun en solo (avant le build du mardi).
- Jeu : Projet commun avec le groupe (discussions et décisions, pas que du travail solo). Ven : cours à l'Octagone (Spé), sinon 2h de perso.
  Les semaines avec cours le vendredi, les 2h de perso passent au mardi après-midi.
- Horaires de l'école : 9h30-12h30 et 13h30-16h30 (cours, et jours de review de sprint ou de milestone car il y a des profs). Le reste garde 9h30-12h / 14h-16h30.
- Sam : courses le matin, ménage l'après-midi. Dim : libre (2h de perso en option).
- Imprévus fréquents (famille, grand-mère).

## Début et fin d'année
- Avant le 05/11/2026 (`DEBUT_ANNEE`), les jours sont vides.
- L'école finit en juillet : à partir du 26/07/2027 (`FIN_ANNEE` dans `data.js`), les jours sont vides. L'appli n'est pas limitée dans le temps : l'utilisateur veut la réutiliser les années suivantes.

## Projet de groupe (planning reçu le 05/11/2026)
- Reviews le jeudi (sauf exceptions) : MS1 05/11, SP3 ven 20/11 (distance), SP4 03/12 (distance), SP5 17/12 (distance), MS2 mer 23/12, SP6 14/01, SP7 04/02, MS3 11/02, SP8 25/02, SP9 11/03, SP10 25/03, SP11 08/04, MS4 15/04, SP12 29/04, SP13 13/05, SP14 27/05, SP15 10/06, MS5 17/06.
- Semaine STAB avant chaque MS. SP6 (24/12 au 14/01) = sprint vacances, léger.
- Changement du 15/12/2026 (le doc du groupe n'est pas à jour) : pas de MS2 review ni de STAB en décembre, le 23/12 est la Sprint 5 review. La PoC continue jusqu'à la rentrée de janvier ; la Vertical Slice démarre le 11/01/2027 et finit toujours à la MS3 du 11/02.

## Planning de l'école (calendrier des profs, pas le planning officiel du bachelor)
- Dernier export CSV : 15/12/2026 dans les fichiers du projet (`planning/planning-ecole-2026-12-15.csv`, l'ancien du 26/11 reste à côté). Classe de l'utilisateur : GP-924.
- Semaines summatives (pas de cours) : 16-20/11, 15-19/02, 03-07/05, 19-23/07 ; corrections 26-30/07. Fériés : 26/03, 29/03, 06/05, 17/05.

## Infos en attente (au 05/11/2026)
- Jeu 17 déc 2026 9h30 = rendu du support de présentation du jeu (ASP) ; ven 18 déc = présentation du jeu (ASP) à SAE Genève, Carouge, créneau Games Programming 9h30-11h15 (15 min par étudiant, ordre donné par le responsable de section) ; pas de présentation du Projet commun ce jour-là, et pas de rendu à 23h59. Mer 23/12 = Sprint 5 review à distance (voir Projet de groupe). Présentation perso : mer 13/01 13h30, salle Leman. F1.2 Présentation orale de l'état de l'art (mémoire) : ven 15 janv 2027 à 9h30, même matin que le rendu du Proposal.
- Indisponible du 24 déc 2026 au 2 janv 2027. École fermée jusqu'au 8 janv.
