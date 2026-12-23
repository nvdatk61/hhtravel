import { hash, verify } from "@node-rs/argon2";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";

const SIGN_IN_PATH = "/sign-in/username";
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const vercelUrl = (host: string | undefined) => (host ? `https://${host}` : undefined);

const authBaseURL =
  process.env.BETTER_AUTH_URL ??
  vercelUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  vercelUrl(process.env.VERCEL_URL) ??
  "http://localhost:3000";

export const trustedOrigins = Array.from(
  new Set(
    [
      new URL(authBaseURL).origin,
      vercelUrl(process.env.VERCEL_URL),
      vercelUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",").map((o) => o.trim()) ?? []),
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

export function isTrustedAppOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null" && trustedOrigins.includes(origin));
}

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  baseURL: authBaseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // accounts are created by the Admin only
    minPasswordLength: 10,
    maxPasswordLength: 128,
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: hashed, password }) => verify(hashed, password),
    },
  },
  user: {
    modelName: "user",
    additionalFields: {
      role: { type: "string", required: false, input: false },
      isActive: { type: "boolean", required: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 8,
    updateAge: 60 * 60,
    // Skip the session lookup for a minute at a time. A deactivated or demoted user can
    // keep access for up to this long; deactivation also deletes their sessions.
    cookieCache: { enabled: true, maxAge: 60 },
  },
  // Serverless instances do not share memory, so keep counters in the database.
  rateLimit: { enabled: true, window: 60, max: 20, storage: "database" },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== SIGN_IN_PATH) return;
      const name = String((ctx.body as { username?: string } | undefined)?.username ?? "")
        .trim()
        .toLowerCase();
      const [u] = await db.select().from(schema.user).where(eq(schema.user.username, name));
      if (!u) return; // let the normal flow return the generic invalid-credentials error
      if (u.lockedUntil && u.lockedUntil > new Date()) {
        // Same response AND same timing as a wrong password: skipping the hash below
        // would answer locked accounts near-instantly, letting an attacker learn a
        // username is real (and currently locked) just by timing the request.
        const password = String((ctx.body as { password?: string } | undefined)?.password ?? "");
        await hash(password);
        throw new APIError("UNAUTHORIZED", { message: "Invalid username or password" });
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== SIGN_IN_PATH) return;
      const name = String((ctx.body as { username?: string } | undefined)?.username ?? "")
        .trim()
        .toLowerCase();
      const [u] = await db.select().from(schema.user).where(eq(schema.user.username, name));
      if (!u) return;
      const failed = ctx.context.returned instanceof APIError;
      if (failed) {
        if (u.lockedUntil && u.lockedUntil > new Date()) return; // already locked
        const attempts = u.failedAttempts + 1;
        const lock = attempts >= MAX_FAILED_ATTEMPTS;
        await db
          .update(schema.user)
          .set({
            failedAttempts: lock ? 0 : attempts,
            lockedUntil: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : u.lockedUntil,
          })
          .where(eq(schema.user.id, u.id));
      } else if (u.failedAttempts > 0 || u.lockedUntil) {
        await db
          .update(schema.user)
          .set({ failedAttempts: 0, lockedUntil: null })
          .where(eq(schema.user.id, u.id));
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const [u] = await db.select().from(schema.user).where(eq(schema.user.id, session.userId));
          if (!u?.isActive) throw new APIError("FORBIDDEN", { message: "Account disabled" });
          return { data: session };
        },
      },
    },
  },
  plugins: [username({ minUsernameLength: 3, maxUsernameLength: 50 }), nextCookies()],
});
