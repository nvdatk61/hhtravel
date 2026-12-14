import Image from "next/image";
import Link from "next/link";

type Contact = { hotline: string; facebookUrl: string };

const destinations = [
  {
    name: "Quy Nhơn",
    region: "Miền biển · Bình Định",
    province: "Bình Định",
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
    region: "Miền di sản · Quảng Nam",
    province: "Quảng Nam",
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
          <a href="#about">Chúng tôi là ai</a>
          <a href="#how">Cách hoạt động</a>
          <Link href="/stays">Chỗ nghỉ</Link>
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
          <div className="flex flex-wrap gap-3">
            <Link className="button button-light" href="/stays">Xem chỗ nghỉ <span aria-hidden="true">↗</span></Link>
            {hasContact ? <a className="button button-light" href="#contact">Nhận tư vấn</a> : null}
          </div>
        </div>
        <div className="hero-caption"><span>01 / 03</span><span>Những chốn nghỉ dành riêng cho hành trình của bạn</span></div>
        <span className="hero-side-note" aria-hidden="true">ĐI ĐỂ KHÁM PHÁ, NGHỈ ĐỂ CẢM NHẬN</span>
      </section>

      <section className="intro section-wrap" id="about" aria-labelledby="intro-title">
        <p className="eyebrow"><span /> HH Travel là ai</p>
        <div className="intro-content">
          <h2 id="intro-title">Đứng giữa để<br />việc tìm chỗ nghỉ <em>nhẹ nhàng hơn.</em></h2>
          <div className="intro-copy">
            <p>HH Travel không phải một cơ sở lưu trú. Chúng tôi là đơn vị trung gian: làm việc với nhiều chủ villa, homestay, khách sạn và resort, rồi giúp bạn tìm đúng nơi cho chuyến đi của mình.</p>
            <p>Thay vì tự liên hệ từng nơi, bạn chỉ cần làm việc với một đầu mối. Chúng tôi nắm thông tin, giá theo từng thời điểm và các ưu đãi hiện có của từng cơ sở để tư vấn cho bạn.</p>
            <a className="text-link" href="#how">Xem cách chúng tôi làm việc <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="intro-note"><span>HH</span><span>Một đầu mối,<br />nhiều lựa chọn phù hợp.</span></div>
      </section>

      <section className="values section-wrap" id="how" aria-labelledby="how-title">
        <div className="values-heading">
          <p className="eyebrow"><span /> Cách hoạt động</p>
          <h2 id="how-title">Ba bước để có<br /><em>chỗ nghỉ phù hợp.</em></h2>
        </div>
        <div className="values-list">
          <article className="value-item"><span className="value-symbol">01</span><div><h3>Xem và chọn</h3><p>Duyệt các chỗ nghỉ theo khu vực, xem ảnh, video và thông tin phòng ngay trên website.</p></div></article>
          <article className="value-item"><span className="value-symbol">02</span><div><h3>Liên hệ HH Travel</h3><p>Cho chúng tôi biết nơi bạn thích, ngày đi và số người. Nhân viên sẽ tư vấn và báo giá theo đúng ngày bạn chọn.</p></div></article>
          <article className="value-item"><span className="value-symbol">03</span><div><h3>Chúng tôi kết nối</h3><p>Sau khi bạn chốt lựa chọn, chúng tôi làm việc với cơ sở lưu trú để hoàn tất cho chuyến đi của bạn.</p></div></article>
        </div>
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

      <section className="values section-wrap" id="values" aria-labelledby="values-title">
        <div className="values-heading">
          <p className="eyebrow"><span /> Vì sao qua HH Travel</p>
          <h2 id="values-title">Bớt tìm kiếm.<br /><em>Thêm yên tâm.</em></h2>
        </div>
        <div className="values-list">
          <article className="value-item"><span className="value-symbol">01</span><div><h3>Một đầu mối cho nhiều nơi</h3><p>Không cần nhắn tin hỏi từng chủ nhà. Chúng tôi tổng hợp thông tin các cơ sở để bạn dễ so sánh.</p></div></article>
          <article className="value-item"><span className="value-symbol">02</span><div><h3>Báo giá đúng ngày bạn đi</h3><p>Giá lưu trú khác nhau giữa ngày thường, cuối tuần và dịp lễ. Chúng tôi báo giá từng đêm theo đúng ngày của bạn.</p></div></article>
          <article className="value-item"><span className="value-symbol">03</span><div><h3>Rõ ràng trước khi quyết định</h3><p>Hình ảnh, video, sức chứa, phụ thu và ưu đãi hiện có đều được nói rõ trong lúc tư vấn.</p></div></article>
        </div>
      </section>

      <section className="closing" id="contact" aria-labelledby="closing-title">
        <div className="closing-inner section-wrap">
          <p className="eyebrow"><span /> Liên hệ HH Travel</p>
          <h2 id="closing-title">Bạn đã thấy nơi ưng ý?<br /><em>Hãy nói với chúng tôi.</em></h2>
          <div className="flex flex-wrap justify-center gap-3">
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
        <Link href="/stays">Xem chỗ nghỉ</Link>
        <Link href="/login">Nhân viên đăng nhập</Link>
        <span>© HH Travel</span>
      </footer>
    </main>
  );
}
