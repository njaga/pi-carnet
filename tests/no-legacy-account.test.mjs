import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";

test("the local carnet does not ship the former account stack", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  for (const name of ["next-auth", "@auth/core", "drizzle-orm", "@libsql/client", "bcryptjs"]) {
    assert.equal(pkg.dependencies?.[name], undefined, name);
    assert.equal(Object.keys(lock.packages).some(key =>
      key === "node_modules/" + name || key.endsWith("/node_modules/" + name)
    ), false, name);
  }
  for (const route of ["account", "auth", "methods", "profile", "register", "password-reset", "verify", "provider-logo"]) {
    assert.equal(existsSync(new URL("../src/app/api/" + route + "/route.ts", import.meta.url)), false, route);
  }
  assert.equal(existsSync(new URL("../src/app/api/auth/[...nextauth]/route.ts", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/app/api/export-reminder/route.ts", import.meta.url)), true);
});