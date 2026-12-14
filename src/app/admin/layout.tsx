import type { ReactNode } from "react";
import { requireRole } from "@/server/auth/guard";
import { AdminSidebarNavigation, AdminTopNavigation } from "./admin-navigation";
import { SignOutButton } from "./sign-out-button";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Authorization is enforced here, on the server, for every /admin page.
  const me = await requireRole("ADMIN");

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a className="skip-link" href="#admin-main">Bỏ qua điều hướng</a>

      {/* Desktop: fixed left sidebar */}
      <aside className="hidden border-r border-border/50 bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:gap-6 lg:overflow-y-auto lg:p-4">
        <div className="px-3 pt-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">HH Travel</p>
          <p className="font-medium leading-tight">Khu vực quản trị</p>
        </div>
        <div className="flex-1">
          <AdminSidebarNavigation />
        </div>
        <div className="grid gap-2 border-t border-border/50 px-3 pt-4 text-sm">
          <span className="truncate text-muted-foreground" title={me.name}>{me.name}</span>
          <SignOutButton />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Mobile and tablet: compact top bar */}
        <header className="sticky top-0 z-20 border-b border-border/50 bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:hidden">
          <div className="mb-2 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">HH Travel</p>
              <p className="font-medium leading-tight">Khu vực quản trị</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="max-w-28 truncate text-muted-foreground">{me.name}</span>
              <SignOutButton />
            </div>
          </div>
          <AdminTopNavigation />
        </header>
        <div id="admin-main" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
