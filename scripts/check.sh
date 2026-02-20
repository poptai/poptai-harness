#!/usr/bin/env bash
set -euo pipefail
echo "=== Lint ==="
pnpm lint
echo "=== Typecheck ==="
pnpm typecheck
echo "=== Test ==="
pnpm test
echo "✅ All checks passed"
