import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ db: {} }));
vi.mock("@/server/auth/guard", () => ({ requireRole: vi.fn() }));

import { adjustmentInputSchema, holidayInputSchema, settingsInputSchema } from "./pricing-admin";

describe("holiday input", () => {
  it("accepts a valid period and rejects reversed or impossible dates", () => {
    expect(holidayInputSchema.safeParse({ name: "Tết", startDate: "2027-02-05", endDate: "2027-02-08" }).success).toBe(true);
    expect(holidayInputSchema.safeParse({ name: "Tết", startDate: "2027-02-08", endDate: "2027-02-05" }).success).toBe(false);
    expect(holidayInputSchema.safeParse({ name: "Tết", startDate: "2027-02-30", endDate: "2027-03-01" }).success).toBe(false);
  });
});

describe("adjustments and settings", () => {
  it("requires non-negative whole amounts", () => {
    expect(adjustmentInputSchema.safeParse({ content: "Thêm khách", amount: "200000" }).success).toBe(true);
    expect(adjustmentInputSchema.safeParse({ content: "Thêm khách", amount: "-1" }).success).toBe(false);
    expect(adjustmentInputSchema.safeParse({ content: "Thêm khách", amount: "1.5" }).success).toBe(false);
  });
  it("needs at least one weekend day and an https Facebook link", () => {
    expect(settingsInputSchema.safeParse({ weekendDays: [], hotline: "", facebookUrl: "" }).success).toBe(false);
    expect(settingsInputSchema.safeParse({ weekendDays: ["5", "6"], hotline: "0900", facebookUrl: "https://facebook.com/x" }).success).toBe(true);
    const base = { weekendDays: ["5"] };
    expect(settingsInputSchema.safeParse({ ...base, email: "lienhe@example.com", zalo: "0900 123 456" }).success).toBe(true);
    expect(settingsInputSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
    expect(settingsInputSchema.safeParse({ ...base, zalo: "abc" }).success).toBe(false);
    expect(settingsInputSchema.safeParse({ ...base, facebookUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(settingsInputSchema.safeParse({ weekendDays: ["5"], facebookUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});
