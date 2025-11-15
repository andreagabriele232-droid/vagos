import { type User, type InsertUser, type VagosVerification, type InsertVagosVerification, users, vagosVerifications } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, gte, and } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Vagos verification methods
  createVerification(verification: InsertVagosVerification): Promise<VagosVerification>;
  getVerificationByDiscordId(discordUserId: string): Promise<VagosVerification | undefined>;
  getAllVerifications(): Promise<VagosVerification[]>;
  getVerificationsSince(date: Date): Promise<VagosVerification[]>;
  getTotalVerifications(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    if (!db) throw new Error('Database not available');
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    if (!db) throw new Error('Database not available');
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (!db) throw new Error('Database not available');
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createVerification(verification: InsertVagosVerification): Promise<VagosVerification> {
    if (!db) {
      console.log('⚠️ Database non disponibile - verifica non salvata');
      // Ritorna un oggetto dummy per evitare crash
      return {
        id: 'temp-' + Date.now(),
        discordUserId: verification.discordUserId,
        discordUsername: verification.discordUsername,
        verifiedAt: new Date(),
        messageContent: verification.messageContent || null,
        messageUrl: verification.messageUrl || null,
      };
    }
    const [created] = await db
      .insert(vagosVerifications)
      .values(verification)
      .returning();
    return created;
  }

  async getVerificationByDiscordId(discordUserId: string): Promise<VagosVerification | undefined> {
    if (!db) return undefined;
    const [verification] = await db
      .select()
      .from(vagosVerifications)
      .where(eq(vagosVerifications.discordUserId, discordUserId));
    return verification || undefined;
  }

  async getAllVerifications(): Promise<VagosVerification[]> {
    if (!db) return [];
    return await db
      .select()
      .from(vagosVerifications)
      .orderBy(desc(vagosVerifications.verifiedAt));
  }

  async getVerificationsSince(date: Date): Promise<VagosVerification[]> {
    if (!db) return [];
    return await db
      .select()
      .from(vagosVerifications)
      .where(gte(vagosVerifications.verifiedAt, date))
      .orderBy(desc(vagosVerifications.verifiedAt));
  }

  async getTotalVerifications(): Promise<number> {
    if (!db) return 0;
    const result = await db.select().from(vagosVerifications);
    return result.length;
  }
}

export const storage = new DatabaseStorage();
