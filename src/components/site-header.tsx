import Image from "next/image";
import Link from "next/link";

/** Header shared by every public page. `overlay` floats it over the home hero. */
export function SiteHeader({ overlay = false, featured = false }: { overlay?: boolean; featured?: boolean }) {
  return (
    <header className={overlay ? "site-header" : "site-header site-header-solid"}>
      <Link className="wordmark" href="/" aria-label="HH Travel, về trang chủ">
        <Image className="wordmark-logo" src="/brand/hh-mark.png" alt="" width={256} height={256} priority />
        <span className="wordmark-name">HH TRAVEL</span>
      </Link>
      <nav className="main-nav" aria-label="Điều hướng chính">
        {overlay ? null : <Link href="/">Trang chủ</Link>}
        {featured ? <a href="#destinations">Cơ sở nổi bật</a> : null}
        <Link href="/stays" className="nav-stays">Tìm kiếm chỗ nghỉ</Link>
        <a href="#contact">Liên hệ</a>
      </nav>
      <div className="header-actions">
        <Link className="header-login" href="/login" aria-label="Đăng nhập dành cho nhân viên và quản trị viên">Đăng nhập</Link>
      </div>
    </header>
  );
}
