#!/usr/bin/env bash
set -euo pipefail

MSG="${1:-Update portfolio $(date '+%Y-%m-%d %H:%M')}"

git add -A

if git diff --cached --quiet; then
  echo "No changes to commit."
else
  git commit -m "$MSG"
fi

git push origin main

echo "Pushed to origin/main."
echo "GitHub Pages (https://fire1.github.io) usually updates within 1-2 minutes."
echo "Tip: hard-refresh (Ctrl+Shift+R) if your browser shows cached CSS/JS."
