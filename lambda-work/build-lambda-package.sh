#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WORK_DIR="$ROOT_DIR/lambda-work"
PACKAGE_DIR="$WORK_DIR/build/package"
SITE_DIR="$PACKAGE_DIR/site"

rm -rf "$PACKAGE_DIR"
mkdir -p "$SITE_DIR/locales" "$SITE_DIR/assets/examples"

cp "$ROOT_DIR/index.html" "$SITE_DIR/"
cp "$ROOT_DIR/styles.css" "$SITE_DIR/"
cp "$ROOT_DIR/app.js" "$SITE_DIR/"
cp "$ROOT_DIR/kingdom-blocks.js" "$SITE_DIR/"
cp "$ROOT_DIR/migration-proxy.cjs" "$PACKAGE_DIR/"
cp "$ROOT_DIR/heatmap.js" "$SITE_DIR/"
cp "$ROOT_DIR"/locales/*.json "$SITE_DIR/locales/"
cp "$ROOT_DIR/assets/examples/ocr-reference-kingdoms.png" "$SITE_DIR/assets/examples/"
cp "$WORK_DIR/lambda-handler.js" "$PACKAGE_DIR/"

printf 'Lambda package created at %s\n' "$PACKAGE_DIR"
