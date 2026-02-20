#!/usr/bin/env bash
set -euo pipefail
echo "=== Lint ==="
pnpm lint
echo "=== Typecheck ==="
pnpm typecheck
echo "=== Test ==="
pnpm test run
echo "✅ All checks passed"
