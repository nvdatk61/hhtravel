import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // Managed Postgres closes idle connections; drop ours first instead of reusing a dead one.
    idleTimeoutMillis: 30_000,
    // Neon can need several seconds to wake up and a distant region adds more; still bounded so
    // an unreachable database fails instead of hanging indefinitely.
    connectionTimeoutMillis: 25_000,
    keepAlive: true,
    max: 5,
  });
// An idle client erroring must not crash the process.
pool.on("error", (error) => console.error("Postgres pool error:", error.message));
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
