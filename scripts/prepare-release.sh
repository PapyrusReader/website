#!/usr/bin/env bash
set -euo pipefail
version=${1:?Usage: scripts/prepare-release.sh MAJOR.MINOR.PATCH}
[[ "$version" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]
cd "$(git rev-parse --show-toplevel)"
git fetch origin development master
test -z "$(git status --porcelain)"
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/development)"
branch="release/website-$version"
git switch -c "$branch"
git merge --no-edit origin/master
npm version "$version" --no-git-tag-version
git add package.json package-lock.json
git commit -m "Release website $version"
python3 scripts/release-gate.py --base "$(git rev-parse origin/master)" | grep -Fx release=true
git push -u origin "$branch"
gh pr create --head "$branch" --base master --title "Release website $version" --body "Publish the independently versioned Papyrus website."
