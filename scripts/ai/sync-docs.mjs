import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkProject } from "./check-docs.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));

function skillNames(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith("molife-"))
    .map(entry => entry.name)
    .sort();
}

export function syncSkills(repoRoot = root) {
  const canonicalDir = path.join(repoRoot, ".agents", "skills");
  const mirrorDir = path.join(repoRoot, ".claude", "skills");
  const names = skillNames(canonicalDir);
  const updated = [];
  for (const name of names) {
    const source = path.join(canonicalDir, name, "SKILL.md");
    if (!existsSync(source)) continue;
    const destDir = path.join(mirrorDir, name);
    const dest = path.join(destDir, "SKILL.md");
    mkdirSync(destDir, { recursive: true });
    const next = readFileSync(source);
    const previous = existsSync(dest) ? readFileSync(dest) : null;
    if (!previous || !previous.equals(next)) {
      copyFileSync(source, dest);
      updated.push(name);
    }
  }
  return { skills: names.length, updated };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const synced = syncSkills();
  const result = checkProject();
  if (synced.updated.length) console.log(`Synced skill copies: ${synced.updated.join(", ")}`);
  else console.log(`Skill copies already current: ${synced.skills}`);
  if (result.errors.length) {
    console.error(result.errors.join("\n"));
    process.exitCode = 1;
  } else console.log(`Documentation OK: ${result.files} files, ${result.checked} references, ${result.skills} mirrored skills.`);
}
