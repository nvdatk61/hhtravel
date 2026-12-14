"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/properties", label: "Cơ sở lưu trú" },
  { href: "/admin/holidays", label: "Kỳ nghỉ" },
  { href: "/admin/employees", label: "Nhân viên" },
  { href: "/admin/settings", label: "Cài đặt" },
  { href: "/employee/catalog", label: "Tra cứu nội bộ" },
  { href: "/", label: "Trang công khai" },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng quản trị" className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:pb-0">
      {links.map((link) => {
        const active = link.href === "/admin"
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent/15 hover:text-foreground"}`}
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
