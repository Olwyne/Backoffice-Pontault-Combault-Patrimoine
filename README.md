# Pontault-Combault Patrimoine — site & backoffice

Site de l'association (pages publiques + espace adhérent) et backoffice
(contenus du site + contenus de l'application « Découvrir Pontault-Combault »).
Vue 2.7, Vue CLI 5, Firebase (Realtime Database, Auth, Storage) en mode `compat`.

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
npm run build   # build de prod dans dist/
npm run lint -- --no-fix  # ESLint ; le style du code historique ne remonte qu'en avertissement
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

`overrides` dans `package.json` force des versions corrigées de dépendances
indirectes : `@grpc/grpc-js` (via `firebase` 13) et l'outillage de Vue CLI 5
(`webpack-dev-server` 6, `workbox` 7, `postcss`, `serialize-javascript`,
`cross-spawn`, `uuid`, `glob`). `webpack-dev-server` 6 exige **Node ≥ 22.15**.
Les failles restantes (low/moderate) viennent toutes de Vue 2, en fin de vie :
aucun correctif sans migration vers Vue 3.

Avant de pousser, même vérification en local :

```bash
npm ci && npm run lint -- --no-fix && npm run build && npm audit --omit=dev --audit-level=high
```

## Déploiement

`.github/workflows/deploy.yml` se lance à la main (onglet Actions, « Deploy »)
ou en poussant un tag `v*` :

```bash
git tag v1.0.0 && git push origin v1.0.0
```

Il relance toute la CI puis récupère `dist/` dans un job rattaché à
l'environnement GitHub `production` (relecteurs obligatoires configurables dans
Settings > Environments).

**L'hébergeur n'est pas encore choisi** : le job s'arrête sur un avertissement
et `dist/` reste téléchargeable dans l'artefact du run. Pour brancher la
publication, décommenter dans `deploy.yml` l'exemple qui correspond
(Firebase Hosting ou rsync par SSH) et ajouter les secrets qu'il demande
dans Settings > Secrets and variables > Actions.
