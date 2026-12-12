import type { ReactNode } from "react";
import { requireRole } from "@/server/auth/guard";
import { AdminNavigation } from "./admin-navigation";
import { SignOutButton } from "./sign-out-button";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Authorization is enforced here, on the server, for every /admin page.
  const me = await requireRole("ADMIN");

  return (
    <div className="min-h-screen bg-background">
      <a className="skip-link" href="#admin-main">Bỏ qua điều hướng</a>
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="shrink-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">HH Travel</p>
              <p className="font-medium leading-tight">Khu vực quản trị</p>
            </div>
            <div className="flex items-center gap-3 text-sm lg:hidden">
              <span className="max-w-28 truncate text-muted-foreground">{me.name}</span>
              <SignOutButton />
            </div>
          </div>
          <AdminNavigation />
          <div className="hidden items-center gap-3 text-sm lg:flex">
            <span className="max-w-40 truncate text-muted-foreground">{me.name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div id="admin-main" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        {children}
      </div>
    </div>
  );
}
