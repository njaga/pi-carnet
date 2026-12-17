import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url || (!url.startsWith("file:") && !authToken)) {
  console.error("SQLite absent : TURSO_DATABASE_URL et TURSO_AUTH_TOKEN doivent être définis.");
  process.exit(1);
}
const db = createClient({ url, authToken: authToken || undefined });
try {
  await db.batch([
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      verified_at INTEGER,
      session_version INTEGER NOT NULL DEFAULT 0,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      bio TEXT NOT NULL DEFAULT '',
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS payment_methods (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'Sénégal',
      alias TEXT NOT NULL,
      qr_image TEXT,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS methods_user_idx ON payment_methods(user_id)`,
    `CREATE INDEX IF NOT EXISTS methods_public_user_idx ON payment_methods(user_id, is_public)`,
    `CREATE TABLE IF NOT EXISTS rate_limits (
      id TEXT PRIMARY KEY NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS rate_limits_expiry_idx ON rate_limits(expires_at)`,
    `CREATE TABLE IF NOT EXISTS email_verifications (token_hash TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL)`
  ], "write");
  const columns=await db.execute("PRAGMA table_info(users)");
  if(!columns.rows.some(row=>row.name==="verified_at")){
    await db.execute("ALTER TABLE users ADD COLUMN verified_at INTEGER");
    // Pre-existing accounts were created before the email verification feature.
    await db.execute("UPDATE users SET verified_at=created_at WHERE verified_at IS NULL");
  }
  if(!columns.rows.some(row=>row.name==="session_version")){
    await db.execute("ALTER TABLE users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0");
  }
  console.log("Migrations SQLite appliquées.");
} catch (error) {
  console.error("Échec de migration SQLite :", error instanceof Error ? error.message : "erreur inconnue");
  process.exitCode = 1;
} finally {
  db.close();
}
