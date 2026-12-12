#!/usr/bin/env bash
# workspaceOpen hook: register vendored plugins for this workspace.
# Reads hook JSON on stdin; prints JSON with pluginPaths on stdout.
set -euo pipefail

project_dir="${CURSOR_PROJECT_DIR:-}"
if [[ -z "$project_dir" ]]; then
  # Fallback for manual runs from repo root
  project_dir="$(cd "$(dirname "$0")/.." && pwd)"
fi

plugin_dir="${project_dir}/vendor/pstack"
manifest="${plugin_dir}/.cursor-plugin/plugin.json"

if [[ ! -f "$manifest" ]]; then
  printf '%s\n' '{}'
  exit 0
fi

real_path="$(cd "$plugin_dir" && pwd)"

python3 - "$real_path" <<'PY'
import json, sys
path = sys.argv[1]
print(json.dumps({"pluginPaths": [path]}))
PY