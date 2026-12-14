import { describe, expect, it } from "vitest";
import { nightlyPrices, parseDate, periodsOverlap, priceForNight } from "./pricing";

const base = { weekdayPrice: 1_000_000, weekendPrice: 1_500_000, holidayPrices: [] };
const tet = { name: "Tết", startDate: "2027-02-05", endDate: "2027-02-08", price: 3_000_000 };

describe("priceForNight", () => {
  it("uses the weekday price Sunday to Thursday", () => {
    // 2026-12-14 is a Monday
    expect(priceForNight("2026-12-14", base)).toMatchObject({ price: 1_000_000, kind: "WEEKDAY" });
    expect(priceForNight("2026-12-13", base).kind).toBe("WEEKDAY"); // Sunday
  });
  it("uses the weekend price on Friday and Saturday nights by default", () => {
    expect(priceForNight("2026-12-18", base)).toMatchObject({ price: 1_500_000, kind: "WEEKEND" }); // Fri
    expect(priceForNight("2026-12-19", base).kind).toBe("WEEKEND"); // Sat
  });
  it("honours configured weekend days", () => {
    const sundayWeekend = { ...base, weekendDays: [0] };
    expect(priceForNight("2026-12-13", sundayWeekend).kind).toBe("WEEKEND");
    expect(priceForNight("2026-12-18", sundayWeekend).kind).toBe("WEEKDAY");
  });
  it("prefers the holiday price, inclusive of both ends", () => {
    const input = { ...base, holidayPrices: [tet] };
    expect(priceForNight("2027-02-05", input)).toMatchObject({ price: 3_000_000, kind: "HOLIDAY", label: "Tết" });
    expect(priceForNight("2027-02-08", input).kind).toBe("HOLIDAY");
    expect(priceForNight("2027-02-09", input).kind).not.toBe("HOLIDAY");
    expect(priceForNight("2027-02-04", input).kind).not.toBe("HOLIDAY");
  });
  it("falls back to weekend/weekday when the product has no holiday price", () => {
    // holiday period exists but this product has no price for it -> holidayPrices is empty
    expect(priceForNight("2027-02-06", base).kind).toBe("WEEKEND"); // Saturday
  });
  it("rejects invalid dates", () => {
    expect(() => priceForNight("2026-02-30", base)).toThrow("INVALID_DATE");
  });
});

describe("nightlyPrices", () => {
  it("returns one price per night and excludes the check-out date", () => {
    const r = nightlyPrices("2026-12-17", "2026-12-20", base); // Thu, Fri, Sat
    expect(r.map((n) => n.date)).toEqual(["2026-12-17", "2026-12-18", "2026-12-19"]);
    expect(r.map((n) => n.kind)).toEqual(["WEEKDAY", "WEEKEND", "WEEKEND"]);
  });
  it("handles month and year boundaries", () => {
    const r = nightlyPrices("2026-12-31", "2027-01-02", base);
    expect(r.map((n) => n.date)).toEqual(["2026-12-31", "2027-01-01"]);
  });
  it("rejects empty, reversed and overlong ranges", () => {
    expect(() => nightlyPrices("2026-12-20", "2026-12-20", base)).toThrow("INVALID_RANGE");
    expect(() => nightlyPrices("2026-12-20", "2026-12-19", base)).toThrow("INVALID_RANGE");
    expect(() => nightlyPrices("2026-01-01", "2026-12-31", base)).toThrow("RANGE_TOO_LONG");
  });
});

describe("helpers", () => {
  it("parses only real calendar dates", () => {
    expect(parseDate("2026-12-14")).not.toBeNull();
    expect(parseDate("2026-13-01")).toBeNull();
    expect(parseDate("14/12/2026")).toBeNull();
  });
  it("detects overlapping periods, including touching ends", () => {
    expect(periodsOverlap(tet, { startDate: "2027-02-08", endDate: "2027-02-10" })).toBe(true);
    expect(periodsOverlap(tet, { startDate: "2027-02-09", endDate: "2027-02-10" })).toBe(false);
  });
});
