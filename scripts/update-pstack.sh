#!/usr/bin/env bash
# Re-sync vendor/pstack from https://github.com/cursor/plugins (pstack/).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${ROOT}/vendor/pstack"
UPSTREAM_REPO="https://github.com/cursor/plugins.git"
COMMIT_SHA="${1:-}"

tmpdir="$(mktemp -d)"
cleanup() { rm -rf "$tmpdir"; }
trap cleanup EXIT

if [[ -n "$COMMIT_SHA" ]]; then
  git clone --depth 1 --filter=blob:none --sparse "$UPSTREAM_REPO" "$tmpdir/repo"
  git -C "$tmpdir/repo" fetch --depth 1 origin "$COMMIT_SHA"
  git -C "$tmpdir/repo" checkout -q FETCH_HEAD
else
  git clone --depth 1 --filter=blob:none --sparse "$UPSTREAM_REPO" "$tmpdir/repo"
  COMMIT_SHA="$(git -C "$tmpdir/repo" rev-parse HEAD)"
fi

git -C "$tmpdir/repo" sparse-checkout set pstack

rm -rf "${DEST:?}"/*
cp -a "$tmpdir/repo/pstack/." "$DEST/"

cat > "$DEST/UPSTREAM.md" <<EOF
# pstack upstream vendoring

This directory is a vendored copy of the **pstack** Cursor plugin from the official Cursor plugins marketplace repository.

| Field | Value |
| --- | --- |
| Upstream repository | https://github.com/cursor/plugins |
| Upstream path | \`pstack/\` |
| Upstream commit (synced) | \`${COMMIT_SHA}\` |
| Plugin version (from manifest) | See \`.cursor-plugin/plugin.json\` → \`version\` |
| License | MIT — see \`LICENSE\` in this directory |

## Attribution

Copyright belongs to the upstream authors. Do not remove \`LICENSE\` or this notice when updating.

## Updating

From the repository root:

\`\`\`bash
./scripts/update-pstack.sh [COMMIT_SHA]
\`\`\`

If \`COMMIT_SHA\` is omitted, the script uses the current \`main\` tip of \`cursor/plugins\`.

After updating, commit the diff and mention the new upstream commit in your PR description.
EOF

echo "Synced vendor/pstack from ${UPSTREAM_REPO} @ ${COMMIT_SHA}"