"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    label: "Quản lý",
    links: [
      { href: "/admin", label: "Tổng quan" },
      { href: "/admin/properties", label: "Cơ sở lưu trú" },
      { href: "/admin/holidays", label: "Kỳ nghỉ" },
      { href: "/admin/employees", label: "Nhân viên" },
      { href: "/admin/settings", label: "Cài đặt" },
    ],
  },
  {
    label: "Liên kết",
    links: [
      { href: "/employee/catalog", label: "Tra cứu nội bộ" },
      { href: "/", label: "Trang công khai" },
    ],
  },
];

const base =
  "inline-flex min-h-10 shrink-0 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function isActive(pathname: string, href: string) {
  if (href === "/admin" || href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Vertical sidebar navigation (desktop). */
export function AdminSidebarNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Điều hướng quản trị" className="grid gap-6">
      {groups.map((group) => (
        <div key={group.label} className="grid gap-1">
          <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {group.label}
          </p>
          {group.links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`${base} w-full ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent/15 hover:text-foreground"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/** Horizontal scrolling navigation (mobile and tablet, where the sidebar is hidden). */
export function AdminTopNavigation() {
  const pathname = usePathname();
  const links = groups.flatMap((group) => group.links);
  return (
    <nav aria-label="Điều hướng quản trị" className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 pb-1">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`${base} ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent/15 hover:text-foreground"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
