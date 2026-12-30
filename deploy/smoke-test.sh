#!/usr/bin/env bash
# Checks that web app, API and database of a running instance work together.
# It registers a throwaway user, so do not run it against the real instance.
set -euo pipefail

url=${1:?usage: smoke-test.sh <base url>}
user="smoke-$RANDOM$RANDOM"
password="Smoke-$RANDOM$RANDOM"
request=(curl --silent --show-error --fail --max-time 20)

"${request[@]}" "$url/" | grep --quiet '<app-root'
echo "ok: web app"

"${request[@]}" "$url/api/actuator/health" | grep --quiet '"status":"UP"'
echo "ok: API and database"

"${request[@]}" --header 'Content-Type: application/json' \
  --data "{\"name\":\"Smoke Test\",\"username\":\"$user\",\"password\":\"$password\"}" \
  "$url/api/auth/register"
"${request[@]}" --user "$user:$password" "$url/api/auth/iAm" | grep --quiet "$user"
echo "ok: registration and login"
