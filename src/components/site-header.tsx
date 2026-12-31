import Link from "next/link";
import { LogoMark } from "@/components/logo-mark";

/** Header shared by every public page. `overlay` floats it over the home hero. */
export function SiteHeader({ overlay = false, featured = false }: { overlay?: boolean; featured?: boolean }) {
  return (
    <header className={overlay ? "site-header" : "site-header site-header-solid"}>
      <Link className="wordmark" href="/" aria-label="HH Travel, về trang chủ">
        <LogoMark id="logo-gold-header" size={44} className="wordmark-logo" />
        <span className="wordmark-name">HH TRAVEL</span>
      </Link>
      <nav className="main-nav" aria-label="Điều hướng chính">
        {overlay ? null : <Link href="/">Trang chủ</Link>}
        {featured ? <a href="#destinations">Cơ sở nổi bật</a> : null}
        <Link href="/stays" className="nav-stays">Tất cả chỗ nghỉ</Link>
        <a href="#contact">Liên hệ</a>
      </nav>
      <div className="header-actions">
        {overlay ? <Link className="header-cta" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link> : null}
        <Link className="header-login" href="/login" aria-label="Đăng nhập dành cho nhân viên và quản trị viên">Đăng nhập</Link>
      </div>
    </header>
  );
}
