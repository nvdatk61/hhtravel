// Creates the single ADMIN account. Usage:
//   ADMIN_USERNAME=... ADMIN_PASSWORD=... npm run db:seed-admin
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { user } from "../src/db/schema";
import { createUser, passwordSchema, usernameSchema } from "../src/server/employees";

async function main() {
  const username = usernameSchema.parse(process.env.ADMIN_USERNAME);
  const password = passwordSchema.parse(process.env.ADMIN_PASSWORD);
  const existing = await db.select({ id: user.id }).from(user).where(eq(user.role, "ADMIN"));
  if (existing.length > 0) {
    console.log("An ADMIN already exists; nothing to do.");
    process.exit(0);
  }
  await createUser({ username, fullName: "Administrator", password, role: "ADMIN" });
  console.log(`Created ADMIN "${username}".`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
