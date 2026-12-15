import Image from "next/image";
import Link from "next/link";

import { hasAnyChannel, mailHref, telHref, zaloHref, type PublicContact } from "@/lib/contact";

type FeaturedStay = {
  publicId: string;
  publicName: string;
  province: string;
  ward: string | null;
  typeName: string;
  productCount: number;
  coverMediaId: number | null;
};

export default function HomePage({ contact, stays }: { contact: PublicContact; stays: FeaturedStay[] }) {
  const hasContact = hasAnyChannel(contact);

  return (
    <main>
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="HH Travel, về đầu trang">
          <span className="wordmark-mark">HH</span>
          <span className="wordmark-name">TRAVEL</span>
        </a>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {stays.length > 0 ? <a href="#destinations">Cơ sở nổi bật</a> : null}
          <Link href="/stays">Tất cả chỗ nghỉ</Link>
          <a href="#contact">Liên hệ</a>
        </nav>
        <div className="header-actions">
          <Link className="header-cta" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link>
          <Link className="header-login" href="/login" aria-label="Đăng nhập dành cho nhân viên và quản trị viên">Đăng nhập</Link>
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-image-wrap">
          <Image
            src="/images/hero-retreat.png"
            alt="Khu nghỉ dưỡng yên tĩnh giữa thiên nhiên ven biển Quy Nhơn lúc hoàng hôn"
            fill
            priority
            sizes="100vw"
            className="hero-image"
          />
        </div>
        <div className="hero-shade" />
        <div className="hero-copy" id="main-content">
          <p className="eyebrow hero-eyebrow"><span /> Đơn vị kết nối chỗ nghỉ</p>
          <h1 id="hero-title">Có những nơi<br />khiến ta <em>muốn ở lại.</em></h1>
          <p className="hero-description">HH Travel đồng hành cùng bạn trên hành trình tìm kiếm những chốn nghỉ phù hợp, để mỗi chuyến đi thêm trọn vẹn và đáng nhớ.</p>
          <div className="hero-actions">
            <Link className="button button-solid" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link>
            {hasContact ? <a className="button button-light" href="#contact">Nhận tư vấn</a> : null}
          </div>
        </div>
        <div className="hero-caption"><span>01 / 03</span><span>Những chốn nghỉ dành riêng cho hành trình của bạn</span></div>
        <span className="hero-side-note" aria-hidden="true">ĐI ĐỂ KHÁM PHÁ, NGHỈ ĐỂ CẢM NHẬN</span>
      </section>

      {stays.length > 0 ? (
        <section className="destinations" id="destinations" aria-labelledby="destinations-title">
          <div className="section-wrap destination-heading">
            <div>
              <p className="eyebrow"><span /> Cơ sở đang có chỗ nghỉ</p>
              <h2 id="destinations-title">Chọn một nơi,<br /><em>xem những phòng có thể ở.</em></h2>
            </div>
            <div className="destination-side">
              <p className="destination-blurb">Mỗi cơ sở đều có hình ảnh và thông tin chi tiết từng loại phòng để bạn dễ so sánh.</p>
              <Link className="text-link-light" href="/stays">Xem tất cả cơ sở <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className="destination-grid section-wrap">
            {stays.map((stay, index) => (
              <Link className="destination-card" href={`/stays/${stay.publicId}`} key={stay.publicId}>
                <div className="destination-image-wrap">
                  {stay.coverMediaId ? (
                    <Image src={`/api/public/media/${stay.coverMediaId}`} alt={`${stay.publicName} — ảnh đại diện`} fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized className="destination-image" />
                  ) : (
                    <span className="destination-placeholder">Hình ảnh đang được cập nhật</span>
                  )}
                  <span className="destination-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="destination-arrow" aria-hidden="true">↗</span>
                </div>
                <div className="destination-info">
                  <div><h3>{stay.publicName}</h3><p>{stay.typeName} · {stay.province}{stay.ward ? ` · ${stay.ward}` : ""}</p></div>
                  <span aria-hidden="true">{stay.productCount} lựa chọn</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="closing" id="contact" aria-labelledby="closing-title">
        <div className="closing-inner section-wrap">
          <div className="closing-copy">
            <p className="eyebrow"><span /> Liên hệ HH Travel</p>
            <h2 id="closing-title">Bạn đã thấy nơi ưng ý?<br /><em>Hãy nói với chúng tôi.</em></h2>
            <p className="closing-note">Gửi kèm tên chỗ nghỉ, ngày đi và số người để chúng tôi tư vấn nhanh hơn.</p>
          </div>
          <div className="closing-channels">
            {hasContact ? (
              <ul className="contact-list" aria-label="Các kênh liên hệ">
                {contact.hotline ? <li><a href={telHref(contact.hotline)}><span>Hotline</span><strong>{contact.hotline}</strong><i aria-hidden="true">↗</i></a></li> : null}
                {contact.zalo ? <li><a href={zaloHref(contact.zalo)} target="_blank" rel="noopener noreferrer"><span>Zalo</span><strong>{contact.zalo}</strong><i aria-hidden="true">↗</i></a></li> : null}
                {contact.email ? <li><a href={mailHref(contact.email)}><span>Email</span><strong>{contact.email}</strong><i aria-hidden="true">↗</i></a></li> : null}
                {contact.facebookUrl ? <li><a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer"><span>Facebook</span><strong>Nhắn tin cho chúng tôi</strong><i aria-hidden="true">↗</i></a></li> : null}
              </ul>
            ) : (
              <div className="closing-actions"><Link className="button button-dark" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link></div>
            )}
            {contact.address || contact.hours ? (
              <dl className="contact-meta">
                {contact.address ? <div><dt>Văn phòng</dt><dd>{contact.address}</dd></div> : null}
                {contact.hours ? <div><dt>Giờ làm việc</dt><dd>{contact.hours}</dd></div> : null}
              </dl>
            ) : null}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#top" aria-label="HH Travel, về đầu trang">
          <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
        </a>
        <p>Đơn vị kết nối khách hàng với các cơ sở lưu trú.</p>
        <nav className="footer-links" aria-label="Liên kết chân trang">
          <Link href="/stays">Xem chỗ nghỉ</Link>
          <Link href="/login">Nhân viên đăng nhập</Link>
        </nav>
        <span>© HH Travel</span>
      </footer>
    </main>
  );
}
