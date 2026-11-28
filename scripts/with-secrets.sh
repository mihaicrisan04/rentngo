#!/usr/bin/env bash
# Runs a command with the secrets referenced in .env.tpl injected from 1Password.
# Without 2password, or with NO_1PASSWORD=1, it runs the command as is and the app falls back to .env.local.
set -euo pipefail

template="$(cd "$(dirname "$0")/.." && pwd)/.env.tpl"

if [ "${NO_1PASSWORD:-}" = "1" ]; then
  echo "with-secrets: NO_1PASSWORD=1, using .env.local only" >&2
  exec "$@"
fi

if ! command -v 2password >/dev/null 2>&1; then
  echo "with-secrets: 2password not installed, using .env.local only (bun add -g 2password)" >&2
  exec "$@"
fi

exec 2password env run "$template" -- "$@"
