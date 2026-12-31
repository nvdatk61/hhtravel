import Link from "next/link";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-classes";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Không tìm thấy trang | HH Travel" };

export default function NotFound() {
  return (
    <div className="theme-beige">
      <SiteHeader />
      <main className="mx-auto flex min-h-[60svh] max-w-xl flex-col justify-center gap-4 px-6 py-16 text-center">
        <p className="eyebrow justify-center !mb-0"><span /> 404</p>
        <h1 className="font-serif text-5xl tracking-tight">Không tìm thấy trang này</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Đường dẫn có thể đã thay đổi, hoặc chỗ nghỉ này hiện không còn hiển thị.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link className={primaryButtonClass} href="/stays">Xem chỗ nghỉ</Link>
          <Link className={secondaryButtonClass} href="/">Về trang chủ</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
