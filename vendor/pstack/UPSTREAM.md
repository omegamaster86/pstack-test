# pstack upstream vendoring

This directory is a vendored copy of the **pstack** Cursor plugin from the official Cursor plugins marketplace repository.

| Field | Value |
| --- | --- |
| Upstream repository | https://github.com/cursor/plugins |
| Upstream path | `pstack/` |
| Upstream commit (synced) | `c6a1d764ee9eb0308ee099e17c04e566c76128b9` |
| Plugin version (from manifest) | See `.cursor-plugin/plugin.json` → `version` |
| License | MIT — see `LICENSE` in this directory |

## Attribution

Copyright belongs to the upstream authors. Do not remove `LICENSE` or this notice when updating.

## Updating

From the repository root:

```bash
./scripts/update-pstack.sh [COMMIT_SHA]
```

If `COMMIT_SHA` is omitted, the script uses the current `main` tip of `cursor/plugins`.

After updating, commit the diff and mention the new upstream commit in your PR description.