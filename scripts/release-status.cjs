// Run on the public history, including the proposed changes, before tagging.
const { execFileSync } = require("node:child_process");

function nextRelease({ version, fixes, features, lines, newFeatures }) {
  const [major, minor, patch] = version.split(".").map(Number);
  if (features >= 10 || lines >= 50000) return `v${major + 1}.0.0`;
  if (newFeatures > 0) return `v${major}.${minor + 1}.0`;
  if (fixes >= 5) return `v${major}.${minor}.${patch + 1}`;
  return null;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }).trim();
}

function report() {
  const version = require("../package.json").version;
  const latest = "v" + version;
  const base = "v" + version.split(".")[0] + ".0.0";
  const currentTag = git("describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", "--exclude", "v*-*", "HEAD");
  if (latest !== currentTag) throw new Error("Check out the public history with matching package version and release tags");
  const entries = git("log", "--no-merges", "--format=%s", latest + "..HEAD").split("\n");
  const fixes = entries.filter(title => /^fix(\([^)]+\))?!?: /.test(title)).length;
  const features = git("log", "--no-merges", "--format=%s", base + "..HEAD")
    .split("\n").filter(title => /^feat(\([^)]+\))?!?: /.test(title)).length;
  const lines = git("diff", "--numstat", "--no-renames", base, "HEAD", "--", ".",
    ":(exclude)package-lock.json", ":(exclude)node_modules/**", ":(exclude)output/**")
    .split("\n").reduce((sum, line) => {
      const [added, removed] = line.split("\t");
      return /^\d+$/.test(added) ? sum + Number(added) + Number(removed) : sum;
    }, 0);
  const newFeatures = entries.filter(title => /^feat(\([^)]+\))?!?: /.test(title)).length;
  return { latest, base, fixes, features, newFeatures, lines, next: nextRelease({ version, fixes, features, lines, newFeatures }) };
}

if (require.main === module) console.log(report());
module.exports = { nextRelease };
