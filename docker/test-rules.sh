#!/bin/sh
# Checks the database and storage rules against the running emulators, with the seed accounts.
set -u
DB='http://localhost:9010'
NS='ns=patrimoine-pontault-combault'
SB='http://localhost:9209/v0/b/projet-app-a43c6.appspot.com/o'
FAIL=0

tok() {
  curl -s "http://localhost:9109/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake" \
    -H 'content-type: application/json' \
    -d "{\"email\":\"$1\",\"password\":\"$2\",\"returnSecureToken\":true}" |
    node -pe 'JSON.parse(require("fs").readFileSync(0)).idToken'
}
A=$(tok contact@pontault-combault-patrimoine.fr admin-local)
M=$(tok adherent@example.test adherent-local)

check() { # expected label curl-args...
  exp=$1; label=$2; shift 2
  got=$(curl -s -o /dev/null -w '%{http_code}' "$@")
  if [ "$got" = "$exp" ]; then echo "ok   $label"; else echo "FAIL $label (got $got, want $exp)"; FAIL=1; fi
}

check 401 "anon read root"            "$DB/.json?$NS&shallow=true"
check 200 "anon read app"             "$DB/app.json?$NS&shallow=true"
check 200 "anon read site/contents"   "$DB/site/contents.json?$NS&shallow=true"
check 401 "anon read site/users"      "$DB/site/users.json?$NS&shallow=true"
check 401 "anon write app"            -X PATCH -d '{"x":1}' "$DB/app/lastUpdates.json?$NS"
check 200 "member read own profile"   "$DB/site/users/local-member.json?$NS&auth=$M"
check 401 "member read all users"     "$DB/site/users.json?$NS&shallow=true&auth=$M"
check 200 "member drop own access"    -X PATCH -d '{"hasAccess":false}' "$DB/site/users/local-member.json?$NS&auth=$M"
check 401 "member grant self access"  -X PATCH -d '{"hasAccess":true}' "$DB/site/users/local-member.json?$NS&auth=$M"
check 401 "member docs without access" "$DB/site/documents.json?$NS&auth=$M"
check 401 "member write app"          -X PATCH -d '{"x":1}' "$DB/app/lastUpdates.json?$NS&auth=$M"
check 200 "admin grant access"        -X PATCH -d '{"hasAccess":true}' "$DB/site/users/local-member.json?$NS&auth=$A"
check 200 "member docs with access"   "$DB/site/documents.json?$NS&auth=$M"
check 200 "admin read users"          "$DB/site/users.json?$NS&shallow=true&auth=$A"
check 200 "admin write app"           -X PATCH -d '{"ruleTest":1}' "$DB/app/lastUpdates.json?$NS&auth=$A"
curl -s -o /dev/null -X DELETE "$DB/app/lastUpdates/ruleTest.json?$NS&auth=$A"

check 403 "storage anon upload"   -X POST -H 'content-type: text/plain' --data x "$SB?name=site%2Fhome%2Frules-test.txt"
check 403 "storage member upload" -X POST -H 'content-type: text/plain' -H "Authorization: Firebase $M" --data x "$SB?name=site%2Fhome%2Frules-test.txt"
check 200 "storage admin upload"  -X POST -H 'content-type: text/plain' -H "Authorization: Firebase $A" --data x "$SB?name=site%2Fhome%2Frules-test.txt"
check 200 "storage anon read"     "$SB/site%2Fhome%2Frules-test.txt?alt=media"
curl -s -o /dev/null -X DELETE -H "Authorization: Firebase $A" "$SB/site%2Fhome%2Frules-test.txt"

exit $FAIL
