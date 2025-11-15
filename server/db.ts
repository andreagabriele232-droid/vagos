import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// Supporto opzionale per database - il bot può funzionare anche senza
let pool: Pool | null = null;
let db: ReturnType<typeof drizzle> | null = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle({ client: pool, schema });
  console.log('✅ Database PostgreSQL connesso');
} else {
  console.log('⚠️ DATABASE_URL non trovato - alcune funzionalità (stats, backup) saranno disabilitate');
}

export { pool, db };
