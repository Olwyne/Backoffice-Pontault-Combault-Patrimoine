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
npm run lint    # ESLint (le code historique a encore des erreurs de style)
```
