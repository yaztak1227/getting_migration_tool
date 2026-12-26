const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { nextRelease } = require("../scripts/release-status.cjs");
const { version } = require("../package.json");

test("the browser and package declare the same version", () => {
  const code = fs.readFileSync(require.resolve("../app.js"), "utf8");
  assert.ok(code.includes(`const APP_VERSION = "v${version}";`));
  const lock = require("../package-lock.json");
  assert.equal(lock.version, version);
  assert.equal(lock.packages[""].version, version);
});

test("major thresholds take precedence over features and fixes", () => {
  const change = {version:"1.9.2", fixes:4, features:9, lines:49999, newFeatures:0};
  assert.equal(nextRelease(change), null);
  assert.equal(nextRelease({...change, fixes:5}), "v1.9.3");
  assert.equal(nextRelease({...change, newFeatures:1, fixes:5}), "v1.10.0");
  assert.equal(nextRelease({...change, newFeatures:1, features:10}), "v2.0.0");
  assert.equal(nextRelease({...change, lines:50000}), "v2.0.0");
});
