import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const html = readFileSync("index.html", "utf8");
const checks = [
  ["Persian document language", /<html[^>]+lang=["']fa["']/i],
  ["responsive viewport", /name=["']viewport["']/i],
  ["canonical URL", /rel=["']canonical["']/i],
  ["live price loader", /async function getPrices\s*\(/],
  ["live price response validation", /No valid prices in response/],
  ["chart timestamp validation", /Number\\.isFinite\\(point\\[0\\]\\)/],
  ["chart redraw on resize", /addEventListener\\(\\x27resize\\x27/],
  ["malformed chart response validation", /Invalid chart response/],
  ["profit/loss calculator", /function calc\s*\(/],
  ["portfolio storage", /ccAssets/], ["price alerts", /ccAlerts/],
  ["7-day chart loader", /loadChart/], ["calculate control", /id=["']calculate["']/],
  ["refresh control", /id=["']refresh["']/], ["safe stored-data parsing", /function readStored\s*\(/], ["stored item IDs validated before HTML rendering", /Number\.isSafeInteger\(a\.id\)/],
  ["fee-adjusted proceeds", /a\s*\*\s*s\s*\*\s*\(\s*1\s*-\s*sf\s*\/\s*100\s*\)/],
  ["high-DPI chart sizing", /devicePixelRatio/],
  ["single-point chart safety", /Math\.max\(\s*1\s*,\s*validPoints\.length\s*-\s*1\s*\)/]
];
for (const [label, pattern] of checks) { assert.match(html, pattern, "Missing or changed requirement: " + label); console.log("✓ " + label); }
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/application\/ld\+json/i.test(m[1])).map(m => m[2]).filter(s => s.trim());
assert.ok(scripts.length, "No inline application JavaScript found");
for (let i = 0; i < scripts.length; i++) { const file = ".quality-inline-" + i + ".js"; writeFileSync(file, scripts[i]); const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" }); unlinkSync(file); assert.equal(result.status, 0, result.stderr || "Inline JavaScript syntax failed"); }
console.log("✓ JavaScript syntax (" + scripts.length + " inline script block(s))");
