import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Tabella per tracciare le verifiche vagos
export const vagosVerifications = pgTable("vagos_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discordUserId: text("discord_user_id").notNull(),
  discordUsername: text("discord_username").notNull(),
  verifiedAt: timestamp("verified_at").notNull().defaultNow(),
  messageContent: text("message_content"),
  messageUrl: text("message_url"),
});

export const insertVagosVerificationSchema = createInsertSchema(vagosVerifications).omit({
  id: true,
  verifiedAt: true,
});

export type InsertVagosVerification = z.infer<typeof insertVagosVerificationSchema>;
export type VagosVerification = typeof vagosVerifications.$inferSelect;
