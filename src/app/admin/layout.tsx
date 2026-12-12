import Link from "next/link";
import type { ReactNode } from "react";
import { requireRole } from "@/server/auth/guard";
import { SignOutButton } from "./sign-out-button";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Authorization is enforced here, on the server, for every /admin page.
  const me = await requireRole("ADMIN");
  return (
    <div className="mx-auto max-w-4xl p-6">
      <header className="mb-6 flex items-center justify-between border-b pb-3">
        <nav className="flex gap-4">
          <Link href="/admin" className="font-semibold">
            Quản trị
          </Link>
          <Link href="/admin/employees">Nhân viên</Link>
          <Link href="/admin/properties">Cơ sở lưu trú</Link>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span>{me.name}</span>
          <SignOutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
