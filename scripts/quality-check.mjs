import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const html = readFileSync("index.html", "utf8");
const checks = [
  ["Persian document language", /<html[^>]+lang=["']fa["']/i],
  ["responsive viewport", /name=["']viewport["']/i],
  ["canonical URL", /rel=["']canonical["']/i],
  ["live price loader", /async function getPrices\s*\(/],
  ["profit/loss calculator", /function calc\s*\(/],
  ["portfolio storage", /ccAssets/],
  ["price alerts", /ccAlerts/],
  ["7-day chart loader", /loadChart/],
  ["calculate control", /id=["']calculate["']/],
  ["refresh control", /id=["']refresh["']/],
  ["safe stored-data parsing", /function readStored\s*\(/],
  ["fee-adjusted proceeds", /a\s*\*\s*s\s*\*\s*\(\s*1\s*-\s*sf\s*\/\s*100\s*\)/]
];
for (const [label, pattern] of checks) {
  assert.match(html, pattern, \`Missing or changed requirement: \${label}\`);
  console.log(\`✓ \${label}\`);
}
const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/application\/ld\+json/i.test(match[1]))
  .map(match => match[2]).filter(source => source.trim());
assert.ok(inlineScripts.length, "No inline application JavaScript found");
for (let index = 0; index < inlineScripts.length; index++) {
  const tempFile = \`.quality-inline-\${index}.js\`;
  writeFileSync(tempFile, inlineScripts[index]);
  const result = spawnSync(process.execPath, ["--check", tempFile], { encoding: "utf8" });
  unlinkSync(tempFile);
  assert.equal(result.status, 0, result.stderr || \`JavaScript syntax check failed: \${tempFile}\`);
}
console.log(\`✓ JavaScript syntax (\${inlineScripts.length} inline script block(s))\`);
