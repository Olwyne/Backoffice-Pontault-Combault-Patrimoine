# Pontault-Combault Patrimoine — site & backoffice

Site de l'association (pages publiques + espace adhérent) et backoffice
(contenus du site + contenus de l'application « Découvrir Pontault-Combault »).
Vue 3, Vite, vue-router, Pinia, Bootstrap 5, Firebase (Realtime Database, Auth, Storage) en API modulaire.
Node ≥ 22.15.

## Lancer en local (Docker)

Prérequis : Docker, et le dépôt de l'application cloné à côté de celui-ci
(`../Pontault-Combault-Patrimoine`).

```bash
docker compose up -d
```

| Service | URL |
|---|---|
| Site + backoffice | http://localhost:8180 |
| Application (PWA) | http://localhost:8181 |
| Interface des émulateurs Firebase | http://localhost:4010 |

Les applis tournent sur les **émulateurs Firebase**, jamais sur la prod.
Au premier lancement, `docker/seed.js` crée `emulator-data/` avec les données
publiques de la prod (`app/`, `site/contents`) et deux comptes de test locaux.
Les fiches adhérents et les documents réels ne sont jamais copiés.
Les modifications sont sauvegardées dans `emulator-data/` à l'arrêt (`docker compose stop`).
Pour repartir de zéro : `rm -rf emulator-data`.

Comptes de test (émulateur uniquement) :

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin (backoffice : `/loginAdministration`) | contact@pontault-combault-patrimoine.fr | admin-local |
| Adhérent | adherent@example.test | adherent-local |

## Règles de sécurité Firebase

`database.rules.json` et `storage.rules` : lecture publique des contenus,
écriture réservée à l'admin, fiche adhérent lisible par son propriétaire et
l'admin uniquement, un adhérent ne peut pas s'attribuer `hasAccess`.

Vérification contre les émulateurs (stack lancée) :

```bash
./docker/test-rules.sh
```

Déploiement en prod (nécessite l'accès à la console du projet) :
`firebase deploy --only database,storage`.

## Commandes

```bash
npm run serve   # serveur de dev Vite (émulateurs si VITE_USE_EMULATORS=true)
npm run build   # build de prod dans dist/
npm run preview # sert dist/ en local
npm run lint -- --no-fix  # ESLint (eslint.config.js) ; le style du code historique ne remonte qu'en avertissement
```

## Intégration continue (GitHub Actions)

`.github/workflows/ci.yml` tourne à chaque push sur `master` / `remise-en-etat`,
sur chaque pull request et chaque lundi (pour l'audit) :

| Job | Commande | Bloquant |
|---|---|---|
| lint | `npm run lint -- --no-fix` | oui (erreurs ; les avertissements de style restent affichés) |
| build | `npm run build`, `dist/` gardé 14 jours en artefact | oui |
| audit | `npm audit --omit=dev --audit-level=high` | oui |
| | `npm audit --audit-level=high` (outillage de build inclus) | oui |
| | `npm audit signatures` | oui |

Pas de tests unitaires pour l'instant : le build sert de test de fumée.
Dependabot (`.github/dependabot.yml`) propose les mises à jour npm chaque semaine.

`overrides` dans `package.json` force une version corrigée de `@grpc/grpc-js`
(dépendance indirecte de `firebase` 13). `npm audit` ne remonte aucune faille.

Avant de pousser, même vérification en local :

```bash
npm ci && npm run lint -- --no-fix && npm run build && npm audit --omit=dev --audit-level=high
```

## Déploiement

Hébergement : formule « Perso » d'OVH (pas de SSH, mais le SFTP suffit).
`.github/workflows/deploy.yml` se lance à la main (onglet Actions, « Deploy »)
ou en poussant un tag `v*` :

```bash
git tag v1.0.0 && git push origin v1.0.0
```

Il relance toute la CI, puis envoie `dist/` par SFTP (`index.html` en dernier).
Rien n'est supprimé sur le serveur : les anciens fichiers hachés restent.

À créer dans Settings > Secrets and variables > Actions :

| Nom | Type | Valeur |
|---|---|---|
| `SFTP_HOST` | secret | serveur SFTP de l'hébergement (espace client OVH) |
| `SFTP_USER` | secret | identifiant FTP |
| `SFTP_PASSWORD` | secret | son mot de passe |
| `SFTP_REMOTE_DIR` | variable | dossier racine du domaine, par exemple `www` |

Côté OVH : activer le SFTP sur l'utilisateur FTP (« FTP et SFTP »). Le site
tourne en mode `history` de vue-router : `public/.htaccess` renvoie les adresses
internes vers `index.html`. L'application (dépôt `Pontault-Combault-Patrimoine`)
va à la racine de son propre sous-domaine, avec ses propres secrets.

Des relecteurs obligatoires se règlent dans Settings > Environments > `production`.

## Sauvegarde

`.github/workflows/backup.yml` exporte la Realtime Database chaque dimanche
(03:00 UTC, ou à la main) dans `~/backups/backup-AAAA-MM-JJ.json.gz` de
l'hébergement, hors du dossier public `www/`. Les 12 dernières sont gardées.
Les fiches adhérents y figurent : ne jamais mettre ces fichiers en ligne.

Secrets : les trois `SFTP_*` ci-dessus, plus `FIREBASE_SERVICE_ACCOUNT` (JSON
d'un compte de service, console Firebase > Paramètres > Comptes de service).
Sans ce dernier, l'export est partiel (`app` et `site/contents` seulement) et
le job le signale par un avertissement.

Export à la main, sans passer par GitHub :

```bash
bash scripts/backup.sh sauvegarde.json.gz
```

Restauration d'une partie de la base (écrase tout le contenu du chemin visé) :

```bash
gunzip -c sauvegarde.json.gz | jq .app > app.json
firebase database:set /app app.json --project patrimoine-pontault-combault --instance patrimoine-pontault-combault
```

### Fichiers Firebase Storage

Les fichiers envoyés depuis le backoffice sont dans un bucket Firebase que
Google a bloqué sur le forfait gratuit (HTTP 402). Une fois le projet passé
temporairement en Blaze, les récupérer en gardant l'arborescence :

```bash
node scripts/fetch-storage.mjs ./fichiers-storage            # parties publiques de la base
node scripts/fetch-storage.mjs ./fichiers-storage sauvegarde.json.gz   # d'après une sauvegarde complète
```

`--list` affiche les fichiers trouvés sans rien télécharger.
