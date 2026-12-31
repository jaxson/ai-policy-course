import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { readFileSync } from "node:fs";

const opts = { bundle: true, write: false, jsx: "automatic", jsxImportSource: "preact", alias: { react: "preact/compat" }, target: "es2020" };
const code = buildSync({ ...opts, entryPoints: ["src/App.jsx"], format: "esm", platform: "node" }).outputFiles[0].text;
const { runAssessment, agentReply, PRESETS, MODERN_TREATIES } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const source = readFileSync("src/App.jsx", "utf8");

test("has the 27 treaties and 144 rights the team's paper describes", () => {
  const all = Object.values(MODERN_TREATIES);
  assert.equal(all.length, 27);
  assert.equal(all.reduce((n, t) => n + t.rights.length, 0), 144);
});
test("every scenario runs, and gives the same answer twice", () => {
  for (const { data } of PRESETS) {
    const strip = ({ timestamp, auditId, ...rest }) => rest;
    assert.deepEqual(strip(runAssessment(data)), strip(runAssessment(data)));
  }
});
test("the scenarios score vendors by the paper's weights", () => {
  assert.deepEqual(PRESETS.map((p) => runAssessment(p.data).pillar2.score), [45, 0, 100, 0]);
});
test("the page's exercises still show what they ask about", () => {
  const hits = runAssessment(PRESETS[0].data).pillar1.treatyHits.map((h) => h.key);
  assert.ok(hits.includes("nunavut") && hits.includes("whitecap-dakota"));
  assert.match(agentReply("Nunavut Agreement"), /James Bay/);
});
test("nothing on the page looks official or claims partners", () => {
  for (const w of ["PROTECTED B", "CO-DEVELOPMENT:", "DND / PSPC", "Designed for co-development"]) assert.ok(!source.includes(w), w);
});
test("the app contacts no other site", () => {
  assert.doesNotMatch(source, /https?:\/\/|fetch\(|XMLHttpRequest|WebSocket|sendBeacon/);
});
test("the built file matches the source", () => {
  const built = buildSync({ ...opts, entryPoints: ["src/main.jsx"], minify: true }).outputFiles[0].text;
  assert.equal(readFileSync("public/app.js", "utf8"), built);
});
