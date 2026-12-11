import { describe, expect, it, vi } from "vitest";

vi.mock("@/db", () => ({ db: {} }));
vi.mock("./auth/auth", () => ({ auth: {} }));

import { createEmployeeSchema, passwordSchema, usernameSchema } from "./employees";

describe("employee input validation", () => {
  it("normalizes usernames to lowercase", () => {
    expect(usernameSchema.parse("  Sale_01 ")).toBe("sale_01");
  });
  it("rejects invalid usernames", () => {
    expect(usernameSchema.safeParse("a b").success).toBe(false);
    expect(usernameSchema.safeParse("ab").success).toBe(false);
  });
  it("requires passwords of at least 10 characters", () => {
    expect(passwordSchema.safeParse("123456789").success).toBe(false);
    expect(passwordSchema.safeParse("1234567890").success).toBe(true);
  });
  it("requires a full name", () => {
    const r = createEmployeeSchema.safeParse({ username: "sale1", fullName: " ", password: "1234567890" });
    expect(r.success).toBe(false);
  });
});
