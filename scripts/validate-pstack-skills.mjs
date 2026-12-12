#!/usr/bin/env node
/**
 * CI check: vendored pstack skills must have intact YAML frontmatter (name + description).
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const SKILLS_DIR = join(process.cwd(), "vendor/pstack/skills");
const MANIFEST = join(process.cwd(), "vendor/pstack/.cursor-plugin/plugin.json");

function parseFrontmatter(text) {
  if (!text.startsWith("---\n")) return null;
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) return null;
  const block = text.slice(4, end);
  const fields = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (m) fields[m[1]] = m[2].trim();
  }
  return fields;
}

let failed = false;

try {
  await readFile(MANIFEST, "utf8");
} catch {
  console.error("Missing vendor/pstack/.cursor-plugin/plugin.json");
  process.exit(1);
}

const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
for (const ent of entries) {
  if (!ent.isDirectory()) continue;
  const skillPath = join(SKILLS_DIR, ent.name, "SKILL.md");
  let text;
  try {
    text = await readFile(skillPath, "utf8");
  } catch {
    console.error(`Missing SKILL.md: ${ent.name}`);
    failed = true;
    continue;
  }
  const fm = parseFrontmatter(text);
  if (!fm?.name || !fm?.description) {
    console.error(`Invalid frontmatter in ${skillPath} (need name + description)`);
    failed = true;
  } else if (fm.name !== ent.name) {
    console.error(
      `Skill folder/name mismatch: ${ent.name} vs frontmatter name=${fm.name}`,
    );
    failed = true;
  }
}

if (failed) process.exit(1);
console.log("validate-pstack-skills: OK");