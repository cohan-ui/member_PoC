#!/usr/bin/env bash
# Build the app and publish dist/ to the gh-pages branch (served by GitHub Pages).
# The Google Sheet endpoint is read from .env.production.local (not committed):
#   VITE_SHEET_API_URL=https://script.google.com/macros/s/.../exec
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
tmp=$(mktemp -d)
cp -R dist/. "$tmp"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_AUTHOR_NAME:-deploy}" -c user.email="${GIT_AUTHOR_EMAIL:-deploy@users.noreply.github.com}" commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f "${DEPLOY_REMOTE:-$(git -C "$OLDPWD" remote get-url origin)}" gh-pages ${GIT_PUSH_OPTS:-}
echo "Published to gh-pages"
