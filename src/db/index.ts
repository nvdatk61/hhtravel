import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // Managed Postgres closes idle connections; drop ours first instead of reusing a dead one.
    idleTimeoutMillis: 10_000,
    // Fail fast instead of hanging a request for tens of seconds when the database is unreachable.
    connectionTimeoutMillis: 10_000,
    keepAlive: true,
    max: 5,
  });
// An idle client erroring must not crash the process.
pool.on("error", (error) => console.error("Postgres pool error:", error.message));
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
