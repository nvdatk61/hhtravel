import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/guard";

export const dynamic = "force-dynamic";

/** Sends a freshly signed-in user to the right area for their role. */
export default async function PostLoginPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  redirect(user.role === "ADMIN" ? "/admin" : "/employee/catalog");
}
