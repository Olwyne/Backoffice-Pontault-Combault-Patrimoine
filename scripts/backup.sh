#!/usr/bin/env bash
# Exporte la Realtime Database en JSON compressé : scripts/backup.sh <fichier.json.gz>
# Avec GOOGLE_APPLICATION_CREDENTIALS (compte de service) : export complet, fiches adhérents incluses.
# Sans : seules les parties publiques (app, site/contents), pour pouvoir tester.
set -euo pipefail

out=${1:?usage: backup.sh <fichier.json.gz>}
project=patrimoine-pontault-combault
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

if [ -n "${GOOGLE_APPLICATION_CREDENTIALS:-}" ]; then
  npx --yes firebase-tools database:get / --project "$project" --instance "$project" > "$tmp/db.json"
else
  echo "::warning::Pas de compte de service : export partiel (app + site/contents)." >&2
  base="https://$project.firebaseio.com"
  curl -fsS "$base/app.json" > "$tmp/app.json"
  curl -fsS "$base/site/contents.json" > "$tmp/contents.json"
  jq -n --slurpfile a "$tmp/app.json" --slurpfile c "$tmp/contents.json" \
    '{app: $a[0], site: {contents: $c[0]}}' > "$tmp/db.json"
fi

# Un export vide ou tronqué ne doit jamais écraser une bonne sauvegarde.
jq -e 'type == "object" and has("app")' "$tmp/db.json" > /dev/null
[ "$(wc -c < "$tmp/db.json")" -gt 1000000 ] || { echo "Export suspect (trop petit)" >&2; exit 1; }

gzip -9 -c "$tmp/db.json" > "$out"
echo "Sauvegarde écrite : $out ($(wc -c < "$out") octets)"
