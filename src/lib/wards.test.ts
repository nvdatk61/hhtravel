import { describe, expect, it } from "vitest";
import { PROVINCES } from "./provinces";
import { isWardOf, wardsOf } from "./wards";

describe("wards", () => {
  it("has communes for every one of the 34 provinces, 3,321 in total", () => {
    const total = PROVINCES.reduce((sum, province) => {
      expect(wardsOf(province).length).toBeGreaterThan(0);
      return sum + wardsOf(province).length;
    }, 0);
    expect(total).toBe(3321);
  });

  it("checks that a commune belongs to its province", () => {
    expect(isWardOf("Lào Cai", "Phường Sa Pa")).toBe(true);
    expect(isWardOf("Hà Nội", "Phường Sa Pa")).toBe(false);
    expect(isWardOf("Bình Định", "Phường Quy Nhơn")).toBe(false);
    expect(wardsOf("Không có")).toEqual([]);
  });
});
