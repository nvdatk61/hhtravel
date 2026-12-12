import Image from "next/image";
import Link from "next/link";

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

export default function HomePage() {
  return (
    <main>
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="HH Travel, về đầu trang">
          <span className="wordmark-mark">HH</span>
          <span className="wordmark-name">TRAVEL</span>
        </a>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <a href="#about">Câu chuyện</a>
          <Link href="/stays">Điểm đến</Link>
          <a href="#values">Vì sao HH</a>
        </nav>
        <Link className="header-cta" href="/stays">Khám phá chỗ nghỉ <span aria-hidden="true">↗</span></Link>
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
          <p className="eyebrow hero-eyebrow"><span /> Đi để tìm thấy mình</p>
          <h1 id="hero-title">Có những nơi<br />khiến ta <em>muốn ở lại.</em></h1>
          <p className="hero-description">HH Travel chọn lọc những chốn nghỉ có câu chuyện — để mỗi chuyến đi bắt đầu bằng cảm hứng và khép lại bằng một ký ức đẹp.</p>
          <Link className="button button-light" href="/stays">Tìm chỗ nghỉ <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-caption"><span>01 / 03</span><span>Những chốn nghỉ được chọn bằng sự thấu cảm</span></div>
        <span className="hero-side-note" aria-hidden="true">VIỆT NAM · NHỮNG ĐIỂM ĐẾN CÓ GU</span>
      </section>

      <section className="intro section-wrap" id="about" aria-labelledby="intro-title">
        <p className="eyebrow"><span /> Lời chào từ HH Travel</p>
        <div className="intro-content">
          <h2 id="intro-title">Không chỉ là<br />một nơi để <em>đến.</em></h2>
          <div className="intro-copy">
            <p>Đó là căn nhà nhỏ mở cửa đón nắng. Là buổi sáng thức dậy giữa rừng thông. Là bữa cơm ngon và những người chủ khiến ta thấy thân quen.</p>
            <p>Chúng tôi tin rằng chỗ ở đúng có thể làm một chuyến đi trở nên khác biệt. Vì vậy, HH Travel tìm kiếm những nơi đáng nhớ — bằng sự chỉn chu, gần gũi và chân thành.</p>
            <a className="text-link" href="#values">Khám phá điều HH tin <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="intro-note"><span>HH</span><span>Hành trình bắt đầu<br />từ một lựa chọn tử tế.</span></div>
      </section>

      <section className="destinations" id="destinations" aria-labelledby="destinations-title">
        <div className="section-wrap destination-heading">
          <div>
            <p className="eyebrow"><span /> Những miền đang gọi</p>
            <h2 id="destinations-title">Chọn một nơi,<br /><em>rồi cứ thế lên đường.</em></h2>
          </div>
          <p className="destination-blurb">Từ tiếng sóng vỗ đến sương sớm trên đồi — mỗi vùng đất mang một nhịp riêng. Hãy bắt đầu với nơi khiến bạn thấy mình thuộc về.</p>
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
                <span aria-hidden="true">Khám phá</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="values section-wrap" id="values" aria-labelledby="values-title">
        <div className="values-heading">
          <p className="eyebrow"><span /> Một cách đi khác</p>
          <h2 id="values-title">Đi chậm hơn.<br /><em>Cảm nhận nhiều hơn.</em></h2>
        </div>
        <div className="values-list">
          <article className="value-item"><span className="value-symbol">01</span><div><h3>Chọn nơi có câu chuyện</h3><p>Mỗi điểm dừng là một không gian có cá tính, được chọn vì cảm giác mà nơi ấy mang lại.</p></div></article>
          <article className="value-item"><span className="value-symbol">02</span><div><h3>Trân trọng sự địa phương</h3><p>Chạm gần hơn vào nhịp sống, hương vị và vẻ đẹp riêng của mỗi vùng đất.</p></div></article>
          <article className="value-item"><span className="value-symbol">03</span><div><h3>Để hành trình thuộc về bạn</h3><p>Không cần đi thật xa hay thật nhiều. Chỉ cần một nơi khiến bạn muốn dành thời gian cho mình.</p></div></article>
        </div>
      </section>

      <section className="closing" id="contact" aria-labelledby="closing-title">
        <div className="closing-inner section-wrap">
          <p className="eyebrow"><span /> Chuyến đi tiếp theo của bạn</p>
          <h2 id="closing-title">Đôi khi, chỉ cần<br />một nơi <em>để bắt đầu.</em></h2>
          <Link className="button button-dark" href="/stays">Khám phá chỗ nghỉ <span aria-hidden="true">↗</span></Link>
          <p className="closing-note">Hãy bắt đầu từ nơi khiến bạn muốn lên đường.</p>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#top" aria-label="HH Travel, về đầu trang">
          <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
        </a>
        <p>Mỗi hành trình, một miền ký ức.</p>
        <Link href="/stays">Khám phá chỗ nghỉ</Link>
        <span>© HH Travel</span>
      </footer>
    </main>
  );
}
