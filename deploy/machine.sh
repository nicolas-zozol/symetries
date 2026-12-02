# Runs on the Robusta machine as root, sent by deploy/deploy.sh through SSM, which sets SHA, REPO and SITE_FILE_B64 above.
# Downloads dist/ and deploy/Caddyfile of the commit from GitHub into a release, points `current` to it, starts or reloads the
# container `math` (static Caddy on 127.0.0.1:7319), checks the page served, then deposits the site file of the shared Caddy.
set -euo pipefail

BASE=/data/robusta/math
IMAGE=caddy:2.11.9-alpine   # the image of the shared Caddy (robusta-infra, stacks/machine, caddy_image)
NAME=math
PORT=7319
KEEP=5

fail() { echo "machine.sh: $*" >&2; exit 1; }

mkdir -p "$BASE/releases"
release="$BASE/releases/$SHA"
if [ ! -f "$release/Caddyfile" ]; then
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  curl -fsSL --retry 3 --max-time 120 "https://codeload.github.com/$REPO/tar.gz/$SHA" -o "$work/src.tgz" \
    || fail "download of $REPO@$SHA failed: is the commit pushed?"
  tar -xzf "$work/src.tgz" -C "$work"
  src=$(find "$work" -mindepth 1 -maxdepth 1 -type d | head -n 1)
  [ -f "$src/dist/index.html" ] && [ -f "$src/deploy/Caddyfile" ] || fail "dist/index.html or deploy/Caddyfile missing in $REPO@$SHA"
  rm -rf "$release.tmp"
  mkdir -p "$release.tmp/site/math/symetries"
  cp -R "$src/dist/." "$release.tmp/site/math/symetries/"
  cp "$src/deploy/Caddyfile" "$release.tmp/Caddyfile"
  rm -rf "$release"
  mv "$release.tmp" "$release"
fi

switch_to() { ln -sfn "$1" "$BASE/current.next" && mv -T "$BASE/current.next" "$BASE/current"; }
running() { [ -n "$(docker ps -q --filter "name=^${NAME}$" --filter status=running)" ]; }
reload() { docker exec "$NAME" caddy reload --config /srv/current/Caddyfile --adapter caddyfile; }

previous=$(readlink "$BASE/current" 2>/dev/null || true)
rollback() {
  if [ -n "$previous" ]; then
    switch_to "$previous"
    running && reload >/dev/null 2>&1 || true
    echo "machine.sh: back to $previous" >&2
  else
    docker rm -f "$NAME" >/dev/null 2>&1 || true
    rm -f "$BASE/current"
  fi
}

switch_to "releases/$SHA"
if running; then
  reload || { rollback; fail "caddy reload of the new release failed"; }
else
  docker rm -f "$NAME" >/dev/null 2>&1 || true
  docker run -d --name "$NAME" --restart unless-stopped --memory 64m \
    --log-driver json-file --log-opt max-size=10m --log-opt max-file=3 \
    -p "127.0.0.1:$PORT:$PORT" -v "$BASE:/srv:ro" \
    "$IMAGE" caddy run --config /srv/current/Caddyfile --adapter caddyfile >/dev/null \
    || { rollback; fail "docker run failed"; }
fi

check=$(mktemp)
served=""
for _ in $(seq 1 20); do
  if curl -fsS --max-time 3 "http://127.0.0.1:$PORT/math/symetries/" -o "$check"; then served=1; break; fi
  sleep 1
done
[ -n "$served" ] || { rollback; fail "no answer on 127.0.0.1:$PORT"; }
cmp -s "$check" "$release/site/math/symetries/index.html" || { rm -f "$check"; rollback; fail "the page served is not the one of $SHA"; }
rm -f "$check"

printf '%s' "$SITE_FILE_B64" | base64 -d | /usr/local/bin/robusta-proxy-site put math

current=$(readlink "$BASE/current")
ls -1t "$BASE/releases" | tail -n +$((KEEP + 1)) | while read -r old; do
  [ "releases/$old" = "$current" ] || rm -rf "${BASE:?}/releases/$old"
done
echo "math: $SHA in place"
