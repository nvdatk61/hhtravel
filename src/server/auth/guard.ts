import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "ADMIN" | "EMPLOYEE";

export type CurrentUser = {
  id: string;
  name: string;
  username: string;
  role: Role;
};

/**
 * Returns the signed-in, active user or null. Checked on the server, once per request:
 * layouts, pages and data functions all call this, so the result is memoized.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  const u = session?.user as
    | (NonNullable<typeof session>["user"] & {
        role?: Role;
        isActive?: boolean;
        username?: string | null;
      })
    | undefined;
  if (!u || !u.isActive || !u.role) return null;
  return { id: u.id, name: u.name, username: u.username ?? "", role: u.role };
});

/** Use in every page, server action and route handler that needs a role. */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect("/");
  return user;
}
