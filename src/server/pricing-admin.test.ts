import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const dbMock = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock("@/db", () => ({ db: dbMock }));
vi.mock("@/server/auth/guard", () => ({ requireRole: vi.fn() }));

import { adjustmentInputSchema, createHoliday, holidayInputSchema, setHolidayActive, settingsInputSchema, updateHoliday } from "./pricing-admin";

type HolidayRow = { id: number; name: string; startDate: string; endDate: string; isActive: boolean };

/** Queues the rows each successive `db.select().from(...).where(...)` call resolves to, in order. */
function queueSelects(...results: HolidayRow[][]) {
  let call = 0;
  dbMock.select = vi.fn(() => ({
    from: vi.fn(() => ({
      where: vi.fn(() => Promise.resolve(results[call++] ?? [])),
    })),
  }));
  dbMock.insert = vi.fn(() => ({ values: vi.fn(() => Promise.resolve()) }));
  dbMock.update = vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(() => Promise.resolve()) })) }));
}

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

const tet: HolidayRow = { id: 1, name: "Tết", startDate: "2027-02-05", endDate: "2027-02-08", isActive: true };

describe("holiday overlap guard", () => {
  it("createHoliday rejects a period overlapping an active holiday", async () => {
    queueSelects([tet]);
    await expect(
      createHoliday({ name: "Trùng", startDate: "2027-02-07", endDate: "2027-02-10" }),
    ).rejects.toThrow("HOLIDAY_OVERLAP");
  });

  it("createHoliday allows a period right after an active holiday ends", async () => {
    queueSelects([tet]);
    await expect(
      createHoliday({ name: "Kế tiếp", startDate: "2027-02-09", endDate: "2027-02-10" }),
    ).resolves.toBeUndefined();
  });

  it("updateHoliday excludes the period's own row, so saving it unchanged doesn't conflict with itself", async () => {
    queueSelects([tet], []); // 1st select: the row being updated; 2nd: other active periods (none)
    await expect(
      updateHoliday(1, { name: "Tết", startDate: "2027-02-05", endDate: "2027-02-08" }),
    ).resolves.toBeUndefined();
  });

  it("updateHoliday still rejects overlap with a different active period", async () => {
    const other: HolidayRow = { id: 2, name: "Giỗ tổ", startDate: "2027-02-09", endDate: "2027-02-09", isActive: true };
    queueSelects([tet], [other]);
    await expect(
      updateHoliday(1, { name: "Tết", startDate: "2027-02-05", endDate: "2027-02-09" }),
    ).rejects.toThrow("HOLIDAY_OVERLAP");
  });

  it("setHolidayActive excludes the period's own row when reactivating it", async () => {
    const inactive = { ...tet, isActive: false };
    queueSelects([inactive], []); // current row (inactive), then other active periods (none)
    await expect(setHolidayActive(1, true)).resolves.toBeUndefined();
  });

  it("setHolidayActive rejects reactivating into an overlap with another active period", async () => {
    const inactive = { ...tet, isActive: false };
    const other: HolidayRow = { id: 2, name: "Giỗ tổ", startDate: "2027-02-06", endDate: "2027-02-06", isActive: true };
    queueSelects([inactive], [other]);
    await expect(setHolidayActive(1, true)).rejects.toThrow("HOLIDAY_OVERLAP");
  });
});
