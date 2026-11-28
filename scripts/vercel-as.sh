#!/usr/bin/env bash
# Runs the Vercel CLI against one of the two accounts during the Vercel migration.
# Tokens come from the gitignored .env.vercel (VERCEL_TOKEN_NEW, optional VERCEL_TOKEN_OLD).
set -euo pipefail

account="${1:?usage: vercel-as.sh old|new <vercel args...>}"
shift

unset VERCEL_TOKEN
env_file="$(cd "$(dirname "$0")/.." && pwd)/.env.vercel"
if [ -f "$env_file" ]; then
  set -a
  . "$env_file"
  set +a
fi

case "$account" in
  old)
    token="${VERCEL_TOKEN_OLD:-}"
    if [ -z "$token" ]; then
      user="$(vercel whoami 2>/dev/null | tail -n 1)"
      if [ "$user" != "mihaicrisan" ]; then
        echo "vercel CLI is logged in as '$user', expected mihaicrisan (or set VERCEL_TOKEN_OLD)" >&2
        exit 1
      fi
    fi
    export VERCEL_ORG_ID="team_evxNupvFj5sMsCXKSkOA93RG"
    export VERCEL_PROJECT_ID="prj_GMvqtarilpIoRKB68SXciQLJfpqD"
    scope=""
    ;;
  new)
    token="${VERCEL_TOKEN_NEW:?VERCEL_TOKEN_NEW missing in .env.vercel}"
    if [ -n "${VERCEL_PROJECT_ID_NEW:-}" ]; then
      export VERCEL_ORG_ID="team_J7QK7V1zDhYikAYG8SzeFSCX"
      export VERCEL_PROJECT_ID="$VERCEL_PROJECT_ID_NEW"
      scope=""
    else
      scope="rngo-ro"
    fi
    ;;
  *)
    echo "unknown account '$account', expected old or new" >&2
    exit 1
    ;;
esac

if [ -n "$token" ]; then
  export VERCEL_TOKEN="$token"
else
  unset VERCEL_TOKEN
fi

exec vercel ${scope:+--scope "$scope"} "$@"
