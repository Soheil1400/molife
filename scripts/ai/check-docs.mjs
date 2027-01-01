import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const prefixes = ["src/", "docs/", ".agents/", ".claude/", "prisma/", "scripts/", "public/", ".github/"];
// These are deliberately absent/generated; do not require them before npm install.
// src/src is mentioned only as a forbidden duplicate tree.
const ignored = (value) => value === "src/src" || value.startsWith("src/generated/") || /[*]|\.\.\./.test(value);

function walkMarkdown(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walkMarkdown(file) : entry.isFile() && entry.name.endsWith(".md") ? [file] : [];
  });
}
function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

export function checkReferences(content, file, repoRoot) {
  const errors = [];
  let checked = 0;
  const check = (value, base, line) => {
    const target = path.resolve(base, value);
    checked++;
    if (!inside(repoRoot, target) || !existsSync(target)) errors.push(`${path.relative(repoRoot, file)}:${line}: missing or outside repository: ${value}`);
  };
  for (const [index, line] of content.split(/\r?\n/).entries()) {
    for (const match of line.matchAll(/`([^\x60\s]+)`/g)) {
      const value = match[1];
      if (prefixes.some(prefix => value.startsWith(prefix)) && !ignored(value)) check(value, repoRoot, index + 1);
    }
    // Local Markdown links only; external URLs and heading anchors need no network.
    for (const match of line.matchAll(/\]\(([^\s)]+)\)/g)) {
      const url = match[1].split("#")[0];
      if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//") || !/\.(md|png|svg|pdf|json|ts|tsx|mjs|ya?ml)$/i.test(url)) continue;
      let decoded;
      try { decoded = decodeURIComponent(url); } catch { errors.push(`${path.relative(repoRoot, file)}:${index + 1}: invalid link encoding`); continue; }
      check(decoded, path.dirname(file), index + 1);
    }
  }
  return { checked, errors };
}

export function checkProject(repoRoot = root) {
  const files = ["AGENTS.md", "README.md", "docs/APP.md"].map(file => path.join(repoRoot, file));
  files.push(...walkMarkdown(path.join(repoRoot, "docs/ai")));
  const errors = [];
  const skills = [];
  for (const location of [".agents", ".claude"]) {
    const dir = path.join(repoRoot, location, "skills");
    const names = readdirSync(dir, { withFileTypes: true }).filter(entry => entry.isDirectory() && entry.name.startsWith("molife-")).map(entry => entry.name).sort();
    skills.push(names);
    for (const name of names) {
      const file = path.join(dir, name, "SKILL.md");
      if (!existsSync(file)) errors.push(`${location}/skills/${name}/SKILL.md missing`);
      else files.push(file);
    }
  }
  if (skills[0].join(",") !== skills[1].join(",")) errors.push("Molife skill lists differ between .agents and .claude");
  for (const name of skills[0]) {
    const canonical = path.join(repoRoot, ".agents/skills", name, "SKILL.md");
    const mirror = path.join(repoRoot, ".claude/skills", name, "SKILL.md");
    if (!existsSync(canonical) || !existsSync(mirror)) continue;
    const source = readFileSync(canonical, "utf8").replace(/\r\n/g, "\n");
    if (!source.startsWith(`---\nname: ${name}\ndescription: `)) errors.push(`Invalid skill metadata: ${name}`);
    if (source !== readFileSync(mirror, "utf8").replace(/\r\n/g, "\n")) errors.push(`Skill copies differ: ${name}`);
  }
  let checked = 0;
  for (const file of files) {
    if (!existsSync(file) || !statSync(file).isFile()) { errors.push(`Missing guide: ${path.relative(repoRoot, file)}`); continue; }
    const result = checkReferences(readFileSync(file, "utf8"), file, repoRoot);
    checked += result.checked;
    errors.push(...result.errors);
  }
  return { files: files.length, checked, skills: skills[0].length, errors };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = checkProject();
  if (result.errors.length) {
    console.error(result.errors.join("\n"));
    process.exitCode = 1;
  } else console.log(`Documentation OK: ${result.files} files, ${result.checked} references, ${result.skills} mirrored skills.`);
}
