import { describe, expect, it } from "vitest";
import { ALLOWED_MEDIA_TYPES, maxBytesFor, productMediaPathPattern } from "./media";

const uuid = "9c47f574-3161-4bd7-94d4-44694cda410f";

describe("product media rules", () => {
  it("accepts the path the client generates", () => {
    expect(productMediaPathPattern(1).test(`products/1/${uuid}.jpg`)).toBe(true);
    expect(productMediaPathPattern(1).test(`products/1/${uuid}.MOV`)).toBe(true);
  });
  it("rejects other products, extensions and traversal", () => {
    expect(productMediaPathPattern(1).test(`products/2/${uuid}.jpg`)).toBe(false);
    expect(productMediaPathPattern(1).test(`products/1/${uuid}.exe`)).toBe(false);
    expect(productMediaPathPattern(1).test(`products/1/../${uuid}.jpg`)).toBe(false);
  });
  it("allows MP4 and MOV video but not WebM", () => {
    expect(ALLOWED_MEDIA_TYPES).toContain("video/quicktime");
    expect(ALLOWED_MEDIA_TYPES).not.toContain("video/webm");
  });
  it("limits videos to 500 MB and images to 15 MB", () => {
    expect(maxBytesFor("video/mp4")).toBe(500 * 1024 * 1024);
    expect(maxBytesFor("image/png")).toBe(15 * 1024 * 1024);
  });
});
