#!/usr/bin/env sh
set -eu

PROJECT_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
RUN_ENV_FILE=${RUN_ENV_FILE:-"$PROJECT_ROOT/run/.env"}
PROJECT_RUN_COMMAND=${PROJECT_RUN_COMMAND:-"npm run start"}

if [ -f "$RUN_ENV_FILE" ]; then set -a; . "$RUN_ENV_FILE"; set +a; fi
if [ -z "$PROJECT_RUN_COMMAND" ]; then echo 'Set PROJECT_RUN_COMMAND.' >&2; exit 1; fi
cd "$PROJECT_ROOT"
exec sh -c "$PROJECT_RUN_COMMAND"
