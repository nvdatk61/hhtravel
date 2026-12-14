import Link from "next/link";
import type { ReactNode } from "react";
import { requireRole } from "@/server/auth/guard";
import { SignOutButton } from "@/app/admin/sign-out-button";

export default async function EmployeeLayout({ children }: { children: ReactNode }) {
  const me = await requireRole("ADMIN", "EMPLOYEE");
  return (
    <div className="mx-auto max-w-6xl p-5 sm:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <nav aria-label="Điều hướng nhân viên" className="flex flex-wrap items-center gap-4">
          <Link href="/employee/catalog" className="font-semibold">HH Travel · Tra cứu</Link>
          <Link href="/" className="text-sm underline">Trang công khai</Link>
          {me.role === "ADMIN" ? <Link href="/admin/properties" className="text-sm underline">Quản trị cơ sở</Link> : null}
        </nav>
        <div className="flex items-center gap-3 text-sm"><span>{me.name}</span><SignOutButton /></div>
      </header>
      {children}
    </div>
  );
}
