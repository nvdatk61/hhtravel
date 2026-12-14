import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-6 text-sm text-muted-foreground">
      <span>© HH Travel · Đơn vị kết nối khách hàng với các cơ sở lưu trú</span>
      <nav aria-label="Liên kết chân trang" className="flex flex-wrap gap-4">
        <Link className="underline-offset-4 hover:underline" href="/">Trang chủ</Link>
        <Link className="underline-offset-4 hover:underline" href="/stays">Xem chỗ nghỉ</Link>
        <Link className="underline-offset-4 hover:underline" href="/login">Nhân viên đăng nhập</Link>
      </nav>
    </footer>
  );
}
