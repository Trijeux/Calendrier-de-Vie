# Format du fichier JSON du Calendrier

Ce document décrit **exactement** le fichier que l'appli Calendrier (téléphone et PC) sait importer
(⚙ → Importer…) et qu'elle produit à l'export. Il est fait pour qu'une autre conversation (ou un script) puisse
générer un fichier valide.

Version du format : **1** (appli 1.0.2).

---

## 1. Structure générale

```json
{
  "format": "calendrier-renarde",
  "version": 1,
  "events": [ … ],
  "deleted": { … }
}
```

| Champ | Type | Obligatoire | Rôle |
|---|---|---|---|
| `format` | texte | **oui** | doit valoir exactement `"calendrier-renarde"`, sinon l'import est refusé |
| `version` | entier | non (défaut `1`) | toujours `1` |
| `events` | liste | non (défaut vide) | les événements (section 2) |
| `deleted` | objet | non (défaut vide) | suppressions à transmettre (section 4) |

- Encodage **UTF-8** (les accents et emojis passent sans problème). JSON standard : pas de commentaires, pas de
  virgule finale.
- Les champs inconnus sont **ignorés** (pas d'erreur).
- Un champ absent prend sa **valeur par défaut** (tableau ci-dessous). Seuls `id`, `date`, `title` et `updatedAt`
  sont indispensables dans un événement.

---

## 2. Un événement

```json
{
  "id": "cours-anglais-lundi",
  "date": "2027-01-04",
  "time": "14:30",
  "title": "Cours d'anglais",
  "notes": "Salle B12",
  "category": "travail",
  "reminder": 10,
  "alarm": false,
  "repeat": "weekly",
  "weekdays": [1, 4],
  "until": "2027-06-30",
  "skipped": ["2027-02-15", "2027-02-18"],
  "alarmSoundAndroid": null,
  "alarmSoundPc": null,
  "alarmMediaAndroid": null,
  "alarmMediaPc": null,
  "updatedAt": 1797368677815
}
```

| Champ | Type | Défaut | Valeurs possibles et règles |
|---|---|---|---|
| `id` | texte | **obligatoire** | identifiant **unique** et **stable** (voir section 5). Lettres, chiffres, tirets. |
| `date` | texte | **obligatoire** | `"AAAA-MM-JJ"`, avec les zéros : `"2027-01-04"`. Pour une répétition : le **premier** jour. |
| `time` | texte ou `null` | `null` | `"HH:MM"` sur 24 h avec les zéros : `"09:05"`, `"14:30"`. `null` = **toute la journée**. |
| `title` | texte | **obligatoire** | le titre affiché. |
| `notes` | texte | `""` | texte libre, peut contenir des retours à la ligne (`\n`). |
| `category` | texte | `"perso"` | une de : `"perso"`, `"travail"`, `"anniv"`, `"sante"`, `"loisirs"`, `"autre"` (sans accent). Valeur inconnue → affichée comme « Autre ». |
| `reminder` | entier ou `null` | `null` | minutes **avant** l'événement. `null` = pas de rappel, `0` = à l'heure. Valeurs proposées dans l'appli : `0`, `10`, `30`, `60`, `1440` (1 jour), `10080` (1 semaine). Un autre nombre fonctionne aussi. |
| `alarm` | booléen | `false` | `false` = **notification** ; `true` = **alarme** (plein écran + sonnerie en boucle). N'a d'effet que si `reminder` n'est pas `null`. |
| `repeat` | texte | `"none"` | `"none"` (une fois), `"daily"` (chaque jour), `"2days"` (tous les 2 jours), `"weekly"` (chaque semaine), `"monthly"` (chaque mois, même numéro de jour), `"yearly"` (chaque année, même jour et mois). |
| `weekdays` | liste d'entiers | `[]` | seulement pour `"weekly"` : jours de la semaine, **1 = lundi … 7 = dimanche**. Ex. `[1, 4]` = lundi et jeudi. `[]` = le même jour de la semaine que `date`. |
| `until` | texte ou `null` | `null` | dernier jour de la répétition, **inclus**, `"AAAA-MM-JJ"`. `null` = sans fin. Ignoré si `repeat` = `"none"`. |
| `skipped` | liste de textes | `[]` | jours où la répétition est **sautée** (vacances…), en `"AAAA-MM-JJ"`. Ignoré si `repeat` = `"none"`. |
| `alarmSoundAndroid` | texte ou `null` | `null` | sonnerie propre à l'événement sur le téléphone. **Laisser `null`** (voir section 6). |
| `alarmSoundPc` | texte ou `null` | `null` | idem sur le PC. **Laisser `null`**. |
| `alarmMediaAndroid` | texte ou `null` | `null` | fond d'alarme propre à l'événement sur le téléphone. **Laisser `null`**. |
| `alarmMediaPc` | texte ou `null` | `null` | idem sur le PC. **Laisser `null`**. |
| `updatedAt` | entier | **obligatoire** | date de dernière modification, en **millisecondes** depuis le 1er janvier 1970 (UTC). Sert à la fusion (section 5). |

### Détails sur les répétitions
- La répétition commence à `date` : rien n'apparaît avant.
- `"2days"` compte à partir de `date` (un jour sur deux).
- `"weekly"` avec `weekdays` : l'événement apparaît tous les jours cochés, **à partir de** `date`
  (`date` n'a pas besoin de tomber un de ces jours-là).
- `"monthly"` le 31 : les mois sans 31 sont sautés. `"yearly"` le 29 février : seulement les années bissextiles.
- Événement « toute la journée » avec rappel : le rappel est calculé à partir de **9h00**.

---

## 3. Exemples prêts à copier

**Rendez-vous simple, notification 30 min avant**
```json
{ "id": "dentiste-2027-01-12", "date": "2027-01-12", "time": "16:00", "title": "Dentiste",
  "category": "sante", "reminder": 30, "updatedAt": 1797368677815 }
```

**Anniversaire chaque année, toute la journée, alarme à 9h00 le jour même**
```json
{ "id": "anniv-maman", "date": "2027-03-08", "time": null, "title": "Anniversaire de maman",
  "category": "anniv", "reminder": 0, "alarm": true, "repeat": "yearly", "updatedAt": 1797368677815 }
```

**Cours le lundi et le jeudi jusqu'au 30 juin, sauf pendant les vacances**
```json
{ "id": "cours-anglais", "date": "2027-01-04", "time": "14:30", "title": "Cours d'anglais",
  "category": "travail", "reminder": 10, "repeat": "weekly", "weekdays": [1, 4],
  "until": "2027-06-30", "skipped": ["2027-02-15", "2027-02-18", "2027-02-22", "2027-02-25"],
  "updatedAt": 1797368677815 }
```

**Médicament tous les jours à 8h, alarme**
```json
{ "id": "medoc-matin", "date": "2027-01-01", "time": "08:00", "title": "Médicament",
  "category": "sante", "reminder": 0, "alarm": true, "repeat": "daily", "updatedAt": 1797368677815 }
```

**Fichier complet minimal**
```json
{
  "format": "calendrier-renarde",
  "version": 1,
  "events": [
    { "id": "dentiste-2027-01-12", "date": "2027-01-12", "time": "16:00", "title": "Dentiste",
      "category": "sante", "reminder": 30, "updatedAt": 1797368677815 }
  ],
  "deleted": {}
}
```

---

## 4. Supprimer des événements avec `deleted`

`deleted` associe un `id` à la date de suppression (millisecondes) :
```json
"deleted": { "ancien-cours-mardi": 1797368700000 }
```
À l'import en mode **Fusionner**, l'événement `ancien-cours-mardi` est supprimé de l'appareil **si** cette date
est plus récente (ou égale) que son `updatedAt`. C'est la seule façon de faire disparaître un événement par une
fusion. En mode **Remplacer tout**, `deleted` est inutile.

---

## 5. Comment l'import fonctionne (important pour générer un fichier)

L'utilisateur choisit à l'import :

- **Remplacer tout** : l'appareil devient une **copie exacte** du fichier (tout le reste est effacé).
  ➜ Le plus simple quand le fichier contient **tout** le calendrier.
- **Fusionner** : pour chaque `id`, la version avec le `updatedAt` **le plus grand** gagne ; les `id` inconnus sont
  ajoutés ; les `deleted` plus récents suppriment.

Conséquences pour générer un fichier :
1. **Des `id` stables.** Si on régénère le fichier, le même événement doit garder le **même `id`**.
   Avec des `id` différents à chaque fois, une fusion crée des **doublons**.
   Bonne pratique : un `id` dérivé du contenu fixe (ex. `"cours-anglais"`, `"anniv-maman"`,
   `"dentiste-2027-01-12"`), ou un identifiant gardé d'une génération à l'autre.
2. **Pour modifier** un événement déjà importé : même `id`, `updatedAt` **plus grand** que l'ancien.
3. **Pour retirer** un événement en fusion : le mettre dans `deleted` avec une date plus grande que son `updatedAt`
   (et le retirer de `events`).
4. `updatedAt` : l'heure actuelle en millisecondes convient (ex. `1797368677815` ≈ 15 décembre 2026).
   Ne pas mettre une date dans le futur lointain : l'appareil ne pourrait plus « gagner » contre ces valeurs.

---

## 6. Ce qu'il ne faut pas générer

- **Sonneries et fonds d'alarme** (`alarmSound…`, `alarmMedia…`) : ils désignent des fichiers **sur un appareil
  précis** (une sonnerie du téléphone, une image copiée dans l'appli). Les laisser à `null` : l'événement utilisera
  la sonnerie et le fond par défaut, et l'utilisateur pourra en choisir d'autres dans l'appli. De toute façon,
  à l'import, l'appareil garde ses propres choix pour les événements qu'il connaît déjà.
- Pas d'heure au format `"9h30"` ou `"9:30"` : toujours `"09:30"`.
- Pas de date `"5/11/2026"` : toujours `"2026-11-05"`.
- Pas de `reminder` en texte (`"0"`) : un nombre (`0`) ou `null`.
- Attention au **nombre d'alarmes** : `"alarm": true` fait sonner comme un réveil, en plein écran, jusqu'à ce qu'on
  appuie sur Arrêter. À réserver aux événements vraiment importants ; le reste en notification (`false`).

---

## 7. Vérification rapide avant d'envoyer le fichier

- [ ] `"format": "calendrier-renarde"` présent
- [ ] chaque événement a `id` (unique), `date`, `title`, `updatedAt`
- [ ] dates `AAAA-MM-JJ`, heures `HH:MM` ou `null`
- [ ] `category` parmi `perso`, `travail`, `anniv`, `sante`, `loisirs`, `autre`
- [ ] `repeat` parmi `none`, `daily`, `2days`, `weekly`, `monthly`, `yearly`
- [ ] `weekdays` entre 1 et 7, seulement avec `weekly`
- [ ] `alarm: true` seulement là où une vraie alarme est voulue
- [ ] `id` identiques à la génération précédente pour les mêmes événements (sinon : importer en **Remplacer tout**)

Dans l'appli : ⚙ → **Importer…** → sélectionner le fichier d'**un clic** puis **Ouvrir** → Fusionner ou Remplacer tout.
