import Image from "next/image";
import Link from "next/link";

type Contact = { hotline: string; facebookUrl: string };

const destinations = [
  {
    name: "Quy Nhơn",
    region: "Miền biển · Gia Lai",
    province: "Gia Lai",
    image: "/images/coastal-retreat.png",
    alt: "Khu nghỉ dưỡng nhỏ nép bên bờ biển xanh ở Việt Nam",
    number: "01",
  },
  {
    name: "Đà Lạt",
    region: "Miền cao nguyên · Lâm Đồng",
    province: "Lâm Đồng",
    image: "/images/highland-retreat.png",
    alt: "Nhà nghỉ gỗ giữa rừng thông phủ sương sớm",
    number: "02",
  },
  {
    name: "Hội An",
    region: "Miền di sản · Đà Nẵng",
    province: "Đà Nẵng",
    image: "/images/heritage-retreat.png",
    alt: "Khoảng sân yên tĩnh trong một căn nhà nghỉ phong cách Hội An",
    number: "03",
  },
];

export default function HomePage({ contact }: { contact: Contact }) {
  const telHref = contact.hotline ? `tel:${contact.hotline.replace(/[^\d+]/g, "")}` : "";
  const hasContact = Boolean(contact.hotline || contact.facebookUrl);

  return (
    <main>
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="HH Travel, về đầu trang">
          <span className="wordmark-mark">HH</span>
          <span className="wordmark-name">TRAVEL</span>
        </a>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <a href="#destinations">Điểm đến</a>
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

      <section className="destinations" id="destinations" aria-labelledby="destinations-title">
        <div className="section-wrap destination-heading">
          <div>
            <p className="eyebrow"><span /> Khu vực đang có chỗ nghỉ</p>
            <h2 id="destinations-title">Chọn một miền,<br /><em>xem những nơi có thể ở.</em></h2>
          </div>
          <p className="destination-blurb">Bắt đầu từ khu vực bạn muốn đến. Mỗi cơ sở đều có hình ảnh và thông tin chi tiết từng loại phòng để bạn dễ so sánh.</p>
        </div>
        <div className="destination-grid section-wrap">
          {destinations.map((destination) => (
            <Link className="destination-card" href={`/stays?province=${encodeURIComponent(destination.province)}`} key={destination.number}>
              <div className="destination-image-wrap">
                <Image src={destination.image} alt={destination.alt} fill sizes="(max-width: 700px) 100vw, 33vw" className="destination-image" />
                <span className="destination-number">{destination.number}</span>
                <span className="destination-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="destination-info">
                <div><h3>{destination.name}</h3><p>{destination.region}</p></div>
                <span aria-hidden="true">Xem chỗ nghỉ</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="closing" id="contact" aria-labelledby="closing-title">
        <div className="closing-inner section-wrap">
          <p className="eyebrow"><span /> Liên hệ HH Travel</p>
          <h2 id="closing-title">Bạn đã thấy nơi ưng ý?<br /><em>Hãy nói với chúng tôi.</em></h2>
          <div className="closing-actions">
            {telHref ? <a className="button button-dark" href={telHref}>Gọi {contact.hotline} <span aria-hidden="true">↗</span></a> : null}
            {contact.facebookUrl ? (
              <a className="button button-dark" href={contact.facebookUrl} target="_blank" rel="noopener noreferrer">Nhắn qua Facebook <span aria-hidden="true">↗</span></a>
            ) : null}
            {!hasContact ? <Link className="button button-dark" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link> : null}
          </div>
          <p className="closing-note">Gửi kèm tên chỗ nghỉ, ngày đi và số người để chúng tôi tư vấn nhanh hơn.</p>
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
