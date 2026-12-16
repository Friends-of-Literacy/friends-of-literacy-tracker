import { test } from "node:test";
import assert from "node:assert/strict";
import { isOriginRefused, ORIGIN_REFUSED, UNREACHABLE, unreachableText } from "../web/src/authErrors.ts";

test("Neon Auth's untrusted-site answer is recognized", () => {
  // The body Neon Auth returned on handoff day for the new site address.
  assert.ok(isOriginRefused({ message: "Invalid origin", code: "INVALID_ORIGIN" }));
  assert.ok(isOriginRefused({ status: 403, error: { code: "INVALID_ORIGIN" } }));
  assert.equal(unreachableText({ code: "INVALID_ORIGIN" }), ORIGIN_REFUSED);
});

test("wrong passwords and network failures are not mistaken for it", () => {
  assert.ok(!isOriginRefused({ message: "Invalid email or password", code: "INVALID_EMAIL_OR_PASSWORD" }));
  assert.ok(!isOriginRefused(new TypeError("Failed to fetch")));
  assert.ok(!isOriginRefused(undefined));
  assert.equal(unreachableText(new TypeError("Failed to fetch")), UNREACHABLE);
});
