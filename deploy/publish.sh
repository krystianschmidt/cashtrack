#!/usr/bin/env bash
# Publishes compose.yaml with fixed image tags on the branch "deploy".
# The branch contains only this file. Nothing happens if it is already up to date.
set -euo pipefail

: "${BACKEND_TAG:?}" "${FRONTEND_TAG:?}"
branch=deploy

git fetch --quiet origin "+refs/heads/$branch:refs/remotes/origin/$branch" 2>/dev/null || true
parent=$(git rev-parse --quiet --verify "refs/remotes/origin/$branch" || true)

file=$(sed -e "s/\${BACKEND_TAG}/$BACKEND_TAG/" -e "s/\${FRONTEND_TAG}/$FRONTEND_TAG/" deploy/compose.yaml | git hash-object -w --stdin)
tree=$(printf '100644 blob %s\tcompose.yaml\n' "$file" | git mktree)

if [ -n "$parent" ] && [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then
  echo "The branch \"$branch\" is already up to date."
  exit 0
fi

commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "deploy: backend $BACKEND_TAG, frontend $FRONTEND_TAG")
git push origin "$commit:refs/heads/$branch"
