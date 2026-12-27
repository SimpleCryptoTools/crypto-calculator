import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const html = readFileSync("index.html", "utf8");
const checks = [
  ["English default document language", /<html[^>]+lang=.{0,3}en/i],
  ["Persian translation markers", /data-fa=/],
  ["language toggle", /id=.{0,3}lang/i],
  ["responsive viewport", /name=["']viewport["']/i],
  ["canonical URL", /rel=["']canonical["']/i],
  ["live price loader", /async function getPrices\s*\(/],
  ["live price response validation", /No valid prices in response/],
  ["chart timestamp validation", /Number\.isFinite\(point\[0\]\)/],
  ["chart redraw on resize", /window\.addEventListener/],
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

assert.match(html, /function readStored\s*\([^)]*\)\s*\{[^}]*try\s*\{[^}]*localStorage\.getItem/s, "Stored data reads must tolerate unavailable or corrupt localStorage");
assert.match(html, /function saveAssets\s*\(\)\s*\{\s*try\s*\{\s*localStorage\.setItem/s, "Portfolio writes must tolerate localStorage failures");
assert.match(html, /function saveAlerts\s*\(\)\s*\{\s*try\s*\{\s*localStorage\.setItem/s, "Alert writes must tolerate localStorage failures");
assert.match(html, /if\s*\(!r\.ok\)\s*throw/, "Price and chart API calls must reject non-success HTTP responses");
assert.match(html, /Price fetch failed|قیمت‌ها دریافت نشدند/, "Price API failures must be surfaced to the user");
assert.match(html, /Chart unavailable|نمودار دریافت نشد/, "Chart API failures must be surfaced to the user");
console.log("✓ browser storage failure guards and API error feedback");
