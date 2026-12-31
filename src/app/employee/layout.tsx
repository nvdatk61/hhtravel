import Link from "next/link";
import type { ReactNode } from "react";
import { requireRole } from "@/server/auth/guard";
import { SignOutButton } from "@/app/admin/sign-out-button";

const navLink =
  "inline-flex min-h-11 items-center rounded-md underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default async function EmployeeLayout({ children }: { children: ReactNode }) {
  const me = await requireRole("ADMIN", "EMPLOYEE");
  return (
    <div className="mx-auto max-w-6xl p-5 sm:p-8">
      <a className="skip-link" href="#employee-main">Bỏ qua điều hướng</a>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
        <nav aria-label="Điều hướng nhân viên" className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link href="/employee/catalog" className={`${navLink} font-semibold`}>HH Travel · Tra cứu</Link>
          <Link href="/" className={`${navLink} text-sm text-muted-foreground hover:text-foreground`}>Trang công khai</Link>
          {me.role === "ADMIN" ? <Link href="/admin/properties" className={`${navLink} text-sm text-muted-foreground hover:text-foreground`}>Quản trị cơ sở</Link> : null}
        </nav>
        <div className="flex items-center gap-3 text-sm"><span>{me.name}</span><SignOutButton /></div>
      </header>
      <div id="employee-main">{children}</div>
    </div>
  );
}
