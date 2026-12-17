import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

let client: Client | undefined;

/** Lazily initialize the remote SQLite connection. Schema changes run separately via db:migrate. */
export function isDatabaseConfigured(): boolean {
  const url = process.env.TURSO_DATABASE_URL;
  return Boolean(url && (url.startsWith("file:") ? !process.env.VERCEL : process.env.TURSO_AUTH_TOKEN));
}

export function getClient(): Client {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || (process.env.VERCEL && url.startsWith("file:")) || (!url.startsWith("file:") && !authToken)) {
    throw new Error("Base SQLite non configurée : TURSO_DATABASE_URL / TURSO_AUTH_TOKEN.");
  }
  client = createClient({ url, authToken: authToken || undefined });
  return client;
}

export async function getDb() {
  return drizzle(getClient(), { schema });
}
