import { describe, expect, it } from "vitest";
import { FOLD_FROM, FOLD_TO, foldForSearch, normalizeKeywords } from "./search";

describe("foldForSearch", () => {
  it("ignores Vietnamese diacritics, case and extra spaces", () => {
    expect(foldForSearch("Sài Gòn")).toBe("sai gon");
    expect(foldForSearch("  SÀI   GÒN ")).toBe("sai gon");
    expect(foldForSearch("Tam Đảo")).toBe("tam dao");
    expect(foldForSearch("Phường Sa Pa")).toBe("phuong sa pa");
    expect(foldForSearch("Thừa Thiên Huế")).toBe("thua thien hue");
  });

  it("folds decomposed (NFD) input the same way as composed input", () => {
    expect(foldForSearch("Đà Lạt".normalize("NFD"))).toBe(foldForSearch("Đà Lạt"));
  });

  it("keeps the SQL translate() tables aligned character by character", () => {
    expect([...FOLD_FROM].length).toBe([...FOLD_TO].length);
    expect(new Set(FOLD_TO)).toEqual(new Set(["a", "e", "i", "o", "u", "y", "d"]));
  });
});

describe("normalizeKeywords", () => {
  it("trims, splits on commas, semicolons and new lines, and drops duplicates ignoring accents", () => {
    expect(normalizeKeywords(" Sài Gòn ,Hồ Chí Minh;HCM\nsai gon, ")).toBe("Sài Gòn, Hồ Chí Minh, HCM");
  });

  it("returns null for empty input", () => {
    expect(normalizeKeywords("")).toBeNull();
    expect(normalizeKeywords(" , ; ")).toBeNull();
    expect(normalizeKeywords(undefined)).toBeNull();
  });
});
