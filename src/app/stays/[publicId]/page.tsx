import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/app/contact-cta";
import { ListingCard } from "@/components/listing-card";
import { ArrowLeftIcon } from "@/components/icons";
import { getPublicProperty } from "@/server/catalog";
import { ProductMediaGallery } from "./rooms/[productId]/product-media-gallery";

export default async function PublicPropertyPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  const result = await getPublicProperty(publicId);
  if (!result) notFound();
  const { property, propertyMedia, products } = result;

  return (
    <main>
      <section className="destinations page-band">
        <header className="section-wrap page-heading">
          <Link href="/stays" className="back-link"><ArrowLeftIcon size={16} /> Tất cả cơ sở</Link>
          <p className="eyebrow"><span /> {property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}</p>
          <h1>{property.publicName}</h1>
          {property.description ? <p className="page-lead">{property.description}</p> : null}
        </header>
      </section>

      {propertyMedia.length ? (
        <section className="section-wrap page-body" aria-label="Hình ảnh và video">
          <ProductMediaGallery items={propertyMedia} title={property.publicName} />
        </section>
      ) : null}

      <section className="destinations page-main" aria-labelledby="rooms-title">
        <div className="section-wrap">
          <div className="page-count">
            <h2 id="rooms-title">Những lựa chọn lưu trú</h2>
            <p>{products.length} lựa chọn</p>
          </div>
          {products.length === 0 ? (
            <div className="page-empty"><p>Thông tin các lựa chọn lưu trú sẽ được cập nhật sớm.</p></div>
          ) : (
            <div className="destination-grid" role="list" aria-label="Sản phẩm lưu trú">
              {products.map((product, index) => {
                const cover = product.media.find((item) => item.mediaType === "IMAGE");
                return (
                  <div role="listitem" key={product.id}>
                    <ListingCard
                      href={`/stays/${property.publicId}/rooms/${product.id}`}
                      mediaId={cover?.id}
                      alt={`${product.publicName} — ảnh`}
                      placeholder="Chưa có ảnh đại diện"
                      title={product.publicName}
                      meta={productMeta(product)}
                      aside="Xem chi tiết"
                      index={index}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="section-wrap page-body">
        <ContactCta about={property.publicName} />
      </div>
    </main>
  );
}

function productMeta(product: { maxGuests: number | null; beds: number | null; view: string | null }) {
  return [
    product.maxGuests ? `${product.maxGuests} khách` : null,
    product.beds ? `${product.beds} giường` : null,
    product.view,
  ]
    .filter(Boolean)
    .join(" · ") || "Thông tin đang được cập nhật";
}
