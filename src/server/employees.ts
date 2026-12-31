import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { account, session, user } from "@/db/schema";
import { auth } from "./auth/auth";
import { requireRole } from "./auth/guard";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.]{3,50}$/, "3-50 characters: a-z, 0-9, _ or .");
export const passwordSchema = z.string().min(8, "Mật khẩu tối thiểu 8 ký tự.").max(128);
export const createEmployeeSchema = z.object({
  username: usernameSchema,
  fullName: z.string().trim().min(1).max(100),
  password: passwordSchema,
});

export type EmployeeRow = {
  id: string;
  username: string | null;
  fullName: string;
  isActive: boolean;
  createdAt: Date;
};

export async function listEmployees(): Promise<EmployeeRow[]> {
  await requireRole("ADMIN");
  return db
    .select({
      id: user.id,
      username: user.username,
      fullName: user.name,
      isActive: user.isActive,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.role, "EMPLOYEE"))
    .orderBy(user.createdAt);
}

/**
 * Creates a user with the given role and a hashed password credential.
 *
 * Low-level primitive with no authorization check of its own: the admin bootstrap script
 * (scripts/seed-admin.ts) calls this directly, before any admin account exists, so there is no
 * session to check. Every other caller must go through `createEmployee` below instead.
 */
export async function createUser(input: {
  username: string;
  fullName: string;
  password: string;
  role: "ADMIN" | "EMPLOYEE";
}) {
  const ctx = await auth.$context;
  const existing = await db.select({ id: user.id }).from(user).where(eq(user.username, input.username));
  if (existing.length > 0) throw new Error("USERNAME_TAKEN");
  const created = await ctx.internalAdapter.createUser(
    {
      name: input.fullName,
      email: `${input.username}@hhtravel.local`,
      emailVerified: true,
      username: input.username,
      displayUsername: input.username,
      role: input.role,
      isActive: true,
    },
    { method: "admin" },
  );
  await ctx.internalAdapter.linkAccount({
    userId: created.id,
    providerId: "credential",
    accountId: created.id,
    password: await ctx.password.hash(input.password),
  });
  return created.id;
}

/** Admin-gated entry point for creating an employee account. */
export async function createEmployee(input: { username: string; fullName: string; password: string }) {
  await requireRole("ADMIN");
  return createUser({ ...input, role: "EMPLOYEE" });
}

async function assertEmployee(id: string) {
  const [u] = await db.select({ role: user.role }).from(user).where(eq(user.id, id));
  if (!u || u.role !== "EMPLOYEE") throw new Error("NOT_AN_EMPLOYEE");
}

export async function setEmployeeActive(id: string, isActive: boolean) {
  await requireRole("ADMIN");
  await assertEmployee(id);
  await db.update(user).set({ isActive }).where(eq(user.id, id));
  if (!isActive) await db.delete(session).where(eq(session.userId, id)); // force sign-out
}

export async function resetEmployeePassword(id: string, password: string) {
  await requireRole("ADMIN");
  await assertEmployee(id);
  const ctx = await auth.$context;
  await db
    .update(account)
    .set({ password: await ctx.password.hash(password) })
    .where(and(eq(account.userId, id), eq(account.providerId, "credential")));
  await db.delete(session).where(eq(session.userId, id));
  await db.update(user).set({ failedAttempts: 0, lockedUntil: null }).where(eq(user.id, id));
}
