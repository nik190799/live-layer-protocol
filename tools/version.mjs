// Keeps the version numbers honest (see VERSIONING.md).
//
//   node tools/version.mjs check            package, lockfile, changelog and spec numbers agree; part of npm test
//   node tools/version.mjs notes <version>  prints that version's changelog section (used by the release workflow)
//   node tools/version.mjs current          prints "<package version> <spec version>"
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

// Every place that states the spec version, and how to read it there.
const SPEC_SOURCES = [
  ["SPEC.md", (t) => t.match(/^\*\*Version (\d+\.\d+)\*\*/m)?.[1]],
];

const pkg = JSON.parse(read("package.json")).version;
const spec = read(SPEC_SOURCES[0][0]).match(/^\*\*Version (\d+\.\d+)\*\*/m)?.[1];

function section(version) {
  const lines = read("CHANGELOG.md").split("\n");
  const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && /^## \[|^\[[^\]]+\]: /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

function tags() {
  try { return execFileSync("git", ["tag", "-l", "v*"], { cwd: root, encoding: "utf8" }).split("\n").filter((t) => SEMVER.test(t.slice(1))); }
  catch { return []; }
}

const cmd = process.argv[2];
if (cmd === "notes") {
  const s = section(process.argv[3]);
  if (!s) { console.error(`no changelog section for ${process.argv[3]}`); process.exit(1); }
  console.log(s);
} else if (cmd === "current") {
  console.log(`${pkg} ${spec}`);
} else if (cmd === "check") {
  const problems = [];
  const m = pkg.match(SEMVER);
  if (!m) problems.push(`package.json version ${pkg} is not MAJOR.MINOR.PATCH`);
  // 1.0 is the maintainer's decision (VERSIONING.md rule 1). When that is decided, change this line in the same pull request.
  if (m && Number(m[1]) >= 1) problems.push(`version ${pkg}: LLP stays on 0.x until the maintainer decides the spec is stable`);
  if (existsSync(new URL("package-lock.json", root))) {
    const lock = JSON.parse(read("package-lock.json"));
    if (lock.version !== pkg || lock.packages?.[""]?.version !== pkg) problems.push(`package-lock.json says ${lock.version}, package.json says ${pkg}: run npm install`);
  }
  if (!read("CHANGELOG.md").includes("## [Unreleased]")) problems.push("CHANGELOG.md has no ## [Unreleased] section");
  if (section(pkg) === null) problems.push(`CHANGELOG.md has no ## [${pkg}] section`);
  for (const [file, get] of SPEC_SOURCES) {
    const v = existsSync(new URL(file, root)) ? get(read(file)) : undefined;
    if (v !== spec) problems.push(`${file} states spec ${v}, SPEC.md states ${spec}`);
  }
  // A new version moves one step from the latest tag: the next patch (normal) or the next minor (rare).
  const prev = tags().map((t) => t.slice(1).split(".").map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).at(-1);
  if (prev && m) {
    const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const same = a === prev[0] && b === prev[1] && c === prev[2];
    const patch = a === prev[0] && b === prev[1] && c === prev[2] + 1;
    const minor = a === prev[0] && b === prev[1] + 1 && c === 0;
    if (!same && !patch && !minor) problems.push(`version ${pkg} skips ahead of the last release ${prev.join(".")}: the next is ${prev[0]}.${prev[1]}.${prev[2] + 1} (or, rarely, ${prev[0]}.${prev[1] + 1}.0)`);
  }
  for (const p of problems) console.log(`FAIL  ${p}`);
  console.log(problems.length ? `\nversions: ${problems.length} problem(s)` : `PASS  versions agree: package ${pkg}, spec ${spec}`);
  if (problems.length) process.exitCode = 1;
} else {
  console.error("usage: node tools/version.mjs check | notes <version> | current"); process.exit(2);
}
