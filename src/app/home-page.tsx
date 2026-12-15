import Image from "next/image";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { PublicContact } from "@/lib/contact";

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
  const hasContact = Boolean(contact.hotline || contact.zalo || contact.email || contact.facebookUrl);

  return (
    <main>
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
      <SiteHeader overlay featured={stays.length > 0} />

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

      <SiteFooter contact={contact} />
    </main>
  );
}
