#!/usr/bin/env bash
# Deploys a clean clone of origin/develop (dev.rngo.ro) or origin/main (rngo.ro) to the rngo-ro Vercel team.
# Run through `mise run deploy:dev|deploy:prod`, which supplies VERCEL_TOKEN and the project ids.
set -euo pipefail

usage="usage: deploy.sh dev|prod [--yes]"
target="${1:?$usage}"
confirmed="${2:-}"

case "$target" in
  dev) branch="develop" ;;
  prod) branch="main" ;;
  *) echo "$usage" >&2; exit 1 ;;
esac

: "${VERCEL_TOKEN:?VERCEL_TOKEN missing; run through mise run deploy:$target}"
: "${VERCEL_ORG_ID:?VERCEL_ORG_ID missing; run through mise run deploy:$target}"
: "${VERCEL_PROJECT_ID:?VERCEL_PROJECT_ID missing; run through mise run deploy:$target}"

if [ "$target" = "prod" ] && [ "$confirmed" != "--yes" ]; then
  read -r -p "Deploy origin/main to production (rngo.ro)? [y/N] " answer
  [ "$answer" = "y" ] || { echo "aborted" >&2; exit 1; }
fi

repo_url="$(git -C "$(dirname "$0")/.." remote get-url origin)"
clone_dir="$(mktemp -d)"
trap 'rm -rf "$clone_dir"' EXIT

git clone --quiet --depth 1 --single-branch --branch "$branch" "$repo_url" "$clone_dir"
cd "$clone_dir"
echo "deploying origin/$branch at $(git rev-parse --short HEAD)" >&2

if [ "$target" = "prod" ]; then
  vercel deploy --yes --prod
else
  url="$(vercel deploy --yes --environment preview --json | jq -r .deployment.url)"
  vercel alias set "$url" dev.rngo.ro
fi
