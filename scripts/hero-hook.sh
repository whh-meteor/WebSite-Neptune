#!/bin/sh
set -e
if ! git diff --cached --quiet -- assets/hero scripts/sync-hero.js; then
  node scripts/sync-hero.js --staged
fi
