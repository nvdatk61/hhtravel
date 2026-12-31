import { beforeEach, describe, expect, it, vi } from "vitest";

const getSessionMock = vi.hoisted(() => vi.fn());
vi.mock("./auth", () => ({ auth: { api: { getSession: getSessionMock } } }));
vi.mock("next/headers", () => ({ headers: vi.fn(() => Promise.resolve(new Headers())) }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

import { getCurrentUser, requireRole } from "./guard";

beforeEach(() => {
  getSessionMock.mockReset();
});

const admin = { id: "1", name: "Admin", username: "admin", role: "ADMIN", isActive: true };
const employee = { id: "2", name: "Sale", username: "sale1", role: "EMPLOYEE", isActive: true };

describe("getCurrentUser", () => {
  it("returns null when there is no session", async () => {
    getSessionMock.mockResolvedValue(null);
    expect(await getCurrentUser()).toBeNull();
  });

  it("returns null for a deactivated user, even with a role", async () => {
    getSessionMock.mockResolvedValue({ user: { ...admin, isActive: false } });
    expect(await getCurrentUser()).toBeNull();
  });

  it("returns null when the session user has no role", async () => {
    getSessionMock.mockResolvedValue({ user: { id: "1", name: "A", username: "a", isActive: true } });
    expect(await getCurrentUser()).toBeNull();
  });

  it("returns the signed-in active user", async () => {
    getSessionMock.mockResolvedValue({ user: employee });
    expect(await getCurrentUser()).toEqual({ id: "2", name: "Sale", username: "sale1", role: "EMPLOYEE" });
  });
});

describe("requireRole", () => {
  it("redirects to /login when signed out", async () => {
    getSessionMock.mockResolvedValue(null);
    await expect(requireRole("ADMIN")).rejects.toThrow("REDIRECT:/login");
  });

  it("redirects to / when signed in with a role that isn't allowed", async () => {
    getSessionMock.mockResolvedValue({ user: employee });
    await expect(requireRole("ADMIN")).rejects.toThrow("REDIRECT:/");
  });

  it("redirects to /login for a deactivated user even if their stored role would match", async () => {
    getSessionMock.mockResolvedValue({ user: { ...admin, isActive: false } });
    await expect(requireRole("ADMIN")).rejects.toThrow("REDIRECT:/login");
  });

  it("returns the user when their role is one of the allowed roles", async () => {
    getSessionMock.mockResolvedValue({ user: admin });
    await expect(requireRole("ADMIN", "EMPLOYEE")).resolves.toEqual({
      id: "1",
      name: "Admin",
      username: "admin",
      role: "ADMIN",
    });
  });
});
