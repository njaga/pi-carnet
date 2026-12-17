import assert from "node:assert/strict";
import { test } from "node:test";
import { getLegacyMove, isPiCarnetPushOrigin, primaryOrigin, legacyOrigin } from "../src/lib/site-origin.ts";

const oldHost = new URL(legacyOrigin).hostname, newHost = new URL(primaryOrigin).hostname;

test("old Pi Links addresses redirect, including the former recovery URL", () => {
  assert.deepEqual(getLegacyMove(oldHost, "/", new URLSearchParams("secret=not-forwarded")), { destination: primaryOrigin + "/", status: 307 });
  assert.deepEqual(getLegacyMove(oldHost, "/", new URLSearchParams("ancien=1&vue=reglages")), { destination: primaryOrigin + "/?vue=reglages", status: 307 });
  assert.deepEqual(getLegacyMove(oldHost, "/privacy", new URLSearchParams()), { destination: primaryOrigin + "/privacy", status: 308 });
  assert.equal(getLegacyMove(newHost, "/", new URLSearchParams()), null);
  assert.equal(getLegacyMove(oldHost, "/api/export-reminder", new URLSearchParams()), null);
});

test("reminders can be managed from both verified origins, not a third site", () => {
  assert.equal(isPiCarnetPushOrigin(legacyOrigin, legacyOrigin, oldHost), true);
  assert.equal(isPiCarnetPushOrigin(primaryOrigin, legacyOrigin, newHost), true);
  assert.equal(isPiCarnetPushOrigin(primaryOrigin, legacyOrigin, oldHost), false);
  assert.equal(isPiCarnetPushOrigin("https://example.com", legacyOrigin, newHost), false);
  assert.equal(isPiCarnetPushOrigin(null, legacyOrigin, newHost), false);
});
