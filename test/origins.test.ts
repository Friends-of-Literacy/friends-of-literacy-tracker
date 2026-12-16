import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAllowedOrigins } from "../src/api/origins.ts";

test("a trailing slash still matches the browser's Origin", () => {
  // The value set on handoff day: the first site was refused until the "/" was removed.
  const allowed = parseAllowedOrigins("https://friends-of-literacy-tracker.vercel.app/,https://fol-staff-demo.vercel.app");
  assert.deepEqual(allowed, ["https://friends-of-literacy-tracker.vercel.app", "https://fol-staff-demo.vercel.app"]);
  assert.ok(allowed.includes("https://friends-of-literacy-tracker.vercel.app"));
});

test("spaces, empty entries and an unset variable give no extra origins", () => {
  assert.deepEqual(parseAllowedOrigins(" https://a.example , ,https://b.example// "), ["https://a.example", "https://b.example"]);
  assert.deepEqual(parseAllowedOrigins(""), []);
  assert.deepEqual(parseAllowedOrigins(undefined), []);
  assert.deepEqual(parseAllowedOrigins(",,"), []);
});

test("other sites stay refused", () => {
  assert.ok(!parseAllowedOrigins("https://a.example").includes("https://evil.example"));
});
