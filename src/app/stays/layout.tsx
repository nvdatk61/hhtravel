import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function StaysLayout({ children }: { children: ReactNode }) {
  return (
    <div className="theme-beige">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
