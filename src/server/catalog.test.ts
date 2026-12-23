import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ db: {} }));
vi.mock("@/server/auth/guard", () => ({ requireRole: vi.fn() }));

import {
  employeeFilterSchema,
  fieldErrorsOf,
  productDetailsInputSchema,
  productInputSchema,
  productPriceInputSchema,
  propertyInputSchema,
} from "./catalog";

describe("catalog input validation", () => {
  it("requires a property name, location and type; keywords and area are optional", () => {
    expect(propertyInputSchema.safeParse({
      typeId: "1",
      publicName: "Nhà bên sóng",
      searchKeywords: "Quy Nhơn, Bình Định",
      province: "Gia Lai",
      ward: "Phường Quy Nhơn",
      exactAddress: "Địa chỉ nội bộ",
      description: "Mô tả",
    }).success).toBe(true);
    expect(propertyInputSchema.safeParse({ typeId: "1", publicName: "Villa A", province: "Lâm Đồng" }).success).toBe(true);
    expect(propertyInputSchema.safeParse({ typeId: "0", publicName: "", province: "" }).success).toBe(false);
  });

  it("only accepts an area (khu vực) that belongs to the chosen province", () => {
    const base = { typeId: "1", publicName: "Homestay mây", province: "Lào Cai" };
    expect(propertyInputSchema.safeParse({ ...base, ward: "Phường Sa Pa" }).success).toBe(true);
    const wrong = propertyInputSchema.safeParse({ ...base, ward: "Phường Ba Đình" });
    expect(wrong.success).toBe(false);
    if (!wrong.success) expect(fieldErrorsOf(wrong.error)).toHaveProperty("ward");
    expect(propertyInputSchema.safeParse({ ...base, ward: "Sapa town" }).success).toBe(false);
  });

  it("reports the first error per field in Vietnamese", () => {
    const result = propertyInputSchema.safeParse({ typeId: "1", publicName: "A", province: "Lâm Đồng" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrorsOf(result.error).publicName).toBe("Tên cơ sở cần ít nhất 2 ký tự");
  });

  it("accepts a product with room number, room class, view and optional capacity", () => {
    const valid = productInputSchema.safeParse({
      productName: "101",
      publicName: "Deluxe",
      view: "Hướng biển",
      maxGuests: "",
      beds: "2",
      weekdayPrice: "1200000",
      weekendPrice: "1600000",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.maxGuests).toBeUndefined();
      expect(valid.data).not.toHaveProperty("productCode");
      expect(valid.data).not.toHaveProperty("bedrooms");
    }
    expect(productInputSchema.safeParse({ productName: "", publicName: "x", weekdayPrice: "-1", weekendPrice: "1" }).success).toBe(false);
  });

  it("validates editable product details without requiring prices", () => {
    expect(productDetailsInputSchema.safeParse({
      productName: "A2",
      publicName: "Suite",
      description: "Mô tả phòng",
      maxGuests: "4",
      beds: "2",
    }).success).toBe(true);
    expect(productDetailsInputSchema.safeParse({ productName: "A2", publicName: "x" }).success).toBe(false);
  });

  it("accepts non-negative whole-number prices only", () => {
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "1250000", weekendPrice: "1500000" }).success).toBe(true);
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "-1", weekendPrice: "1" }).success).toBe(false);
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "1.25", weekendPrice: "1" }).success).toBe(false);
  });

  it("parses the employee keyword and price range, ignoring province", () => {
    const result = employeeFilterSchema.safeParse({ q: "  room  ", province: "Đà Nẵng", minPrice: "500000", maxPrice: "2000000" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ q: "room", minPrice: 500_000, maxPrice: 2_000_000 });
    }
    expect(employeeFilterSchema.parse({ minPrice: "", maxPrice: "" })).toEqual({});
    expect(employeeFilterSchema.parse({ maxPrice: "800000" })).toEqual({ maxPrice: 800_000 });
    expect(employeeFilterSchema.safeParse({ q: "x".repeat(101) }).success).toBe(false);
    expect(employeeFilterSchema.safeParse({ minPrice: "-1" }).success).toBe(false);
    expect(employeeFilterSchema.safeParse({ minPrice: "abc" }).success).toBe(false);
    expect(employeeFilterSchema.safeParse({ minPrice: "2000000", maxPrice: "1000000" }).success).toBe(false);
  });

  it("only accepts provinces from the official list", () => {
    const base = { typeId: "1", publicName: "Villa A" };
    expect(propertyInputSchema.safeParse({ ...base, province: "Lâm Đồng" }).success).toBe(true);
    expect(propertyInputSchema.safeParse({ ...base, province: "Bình Định" }).success).toBe(false);
    expect(propertyInputSchema.safeParse({ ...base, province: "" }).success).toBe(false);
  });

  it("rejects empty or non-digit money", () => {
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "", weekendPrice: "1" }).success).toBe(false);
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "1e6", weekendPrice: "1" }).success).toBe(false);
    expect(productPriceInputSchema.safeParse({ weekdayPrice: "1.000.000", weekendPrice: "1" }).success).toBe(false);
  });
});

describe("escapeLike", () => {
  it("escapes LIKE wildcards", async () => {
    const { escapeLike } = await import("./catalog");
    expect(escapeLike("50%_off\\")).toBe("50\\%\\_off\\\\");
  });
});
