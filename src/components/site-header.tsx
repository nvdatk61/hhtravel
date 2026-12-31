import Link from "next/link";

/** Header shared by every public page. `overlay` floats it over the home hero. */
export function SiteHeader({ overlay = false, featured = false }: { overlay?: boolean; featured?: boolean }) {
  return (
    <header className={overlay ? "site-header" : "site-header site-header-solid"}>
      <Link className="wordmark" href="/" aria-label="HH Travel, về trang chủ">
        <span className="wordmark-mark"><span>HH</span></span>
        <span className="wordmark-name">TRAVEL</span>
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
