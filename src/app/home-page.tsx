import Image from "next/image";
import Link from "next/link";

import { ListingCard } from "@/components/listing-card";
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
          <h1 id="hero-title"><span className="nowrap">Có những nơi</span><br /><span className="nowrap">khiến ta</span> <em className="nowrap">muốn ở lại.</em></h1>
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
              <ListingCard
                key={stay.publicId}
                href={`/stays/${stay.publicId}`}
                mediaId={stay.coverMediaId}
                alt={`${stay.publicName} — ảnh đại diện`}
                title={stay.publicName}
                meta={`${stay.typeName} · ${stay.province}${stay.ward ? ` · ${stay.ward}` : ""}`}
                aside={`${stay.productCount} lựa chọn`}
                index={index}
              />
            ))}
          </div>
        </section>
      ) : null}

      <SiteFooter contact={contact} />
    </main>
  );
}
