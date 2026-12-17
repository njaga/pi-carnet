import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  verifiedAt: integer("verified_at",{mode:"timestamp_ms"}),
  sessionVersion: integer("session_version").notNull().default(0),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio").notNull().default(""),
  isPublic: integer("is_public",{mode:"boolean"}).notNull().default(false),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull(),
});
export const paymentMethods = sqliteTable("payment_methods", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(()=> users.id, {onDelete: "cascade"}),
  provider: text("provider").notNull(),
  label: text("label").notNull().default(""),
  country: text("country").notNull().default("Sénégal"),
  alias: text("alias").notNull(),
  qrImage: text("qr_image"),
  isFavorite: integer("is_favorite",{mode:"boolean"}).notNull().default(false),
  isPublic: integer("is_public",{mode:"boolean"}).notNull().default(false),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull(),
}, (t)=>[ index("methods_user_idx").on(t.userId) ]);

export const emailVerifications = sqliteTable("email_verifications", {
  tokenHash:text("token_hash").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  expiresAt:integer("expires_at").notNull(),
});
export const passwordResets = sqliteTable("password_resets", {
  tokenHash:text("token_hash").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  expiresAt:integer("expires_at").notNull(),
});
