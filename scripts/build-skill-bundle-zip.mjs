import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const stableVersion = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/;
if (typeof version !== "string" || !stableVersion.test(version)) {
  throw new Error("package.json version must be a stable SemVer (MAJOR.MINOR.PATCH)");
}

const args = process.argv.slice(2);
if (args.length > 0 && (args.length !== 2 || args[0] !== "--release-tag")) {
  throw new Error("Usage: npm run build:bundle:zip -- [--release-tag vMAJOR.MINOR.PATCH]");
}
if (args.length > 0 && args[1] !== `v${version}`) {
  throw new Error(`Release tag must be v${version}; received ${JSON.stringify(args[1])}`);
}

const skill = "skills/igapyon-miku-review";
const skillRoot = path.join(root, skill);
const documents = ["README.md", "LICENSE", "TODO.md", "package.json", "docs/miku-soft-reference.md"];
const requiredSkillFiles = [
  "SKILL.md",
  "references/review-decisions.md",
  "references/writing-review.md",
  "references/prompt-review.md",
  "references/agent-skill-review.md",
];
const excludedNames = new Set([".DS_Store", ".git", ".codex", "node_modules"]);
const skillScratch = new Set(["tmp", "output", "state"]);

for (const file of [...documents, ...requiredSkillFiles.map((entry) => `${skill}/${entry}`)]) {
  if (!fs.lstatSync(path.join(root, file), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Required bundle file is missing or invalid: ${file}`);
  }
}

const outputDir = path.join(root, "bundle");
const archiveName = `igapyon-miku-review-skills-${version}.zip`;
fs.mkdirSync(outputDir, { recursive: true });
const temporary = fs.mkdtempSync(path.join(outputDir, ".build-"));

try {
  const contents = path.join(temporary, "contents");
  for (const file of documents) {
    const destination = path.join(contents, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(root, file), destination);
  }

  const skillDestination = path.join(contents, skill);
  fs.mkdirSync(path.dirname(skillDestination), { recursive: true });
  fs.cpSync(skillRoot, skillDestination, {
    recursive: true,
    filter(source) {
      const relative = path.relative(skillRoot, source);
      const topLevel = relative.split(path.sep)[0];
      if (excludedNames.has(path.basename(source)) || skillScratch.has(topLevel)) return false;
      if (fs.lstatSync(source).isSymbolicLink()) {
        throw new Error(`Symbolic links cannot be distributed in the skill bundle: ${relative || skill}`);
      }
      return true;
    },
  });

  const temporaryZip = path.join(temporary, archiveName);
  execFileSync("zip", ["-q", "-X", "-r", temporaryZip, ...documents, "skills"], { cwd: contents });
  execFileSync("unzip", ["-tq", temporaryZip]);
  fs.renameSync(temporaryZip, path.join(outputDir, archiveName));
  console.log(`bundle/${archiveName}`);
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
