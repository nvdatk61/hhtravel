import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/app/contact-cta";
import { SiteFooter } from "@/app/site-footer";
import { getPublicProperty } from "@/server/catalog";
import { ProductMediaGallery } from "./rooms/[productId]/product-media-gallery";

export default async function PublicPropertyPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  const result = await getPublicProperty(publicId);
  if (!result) notFound();
  const { property, propertyMedia, products } = result;

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl content-start gap-8 px-5 py-8 sm:px-8 sm:py-12">
      <header className="grid gap-5 border-b border-border/50 pb-7 sm:pb-9">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="wordmark text-foreground" aria-label="HH Travel, về trang chủ">
            <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
          </Link>
          <Link href="/stays" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline">← Tất cả cơ sở</Link>
        </div>
        <div className="grid gap-3 pt-2">
          <p className="eyebrow"><span /> {property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}</p>
          <h1 className="max-w-4xl font-serif text-4xl leading-none tracking-tight text-balance sm:text-6xl">{property.publicName}</h1>
          {property.description ? <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{property.description}</p> : null}
        </div>
      </header>

      {propertyMedia.length ? <ProductMediaGallery items={propertyMedia} title={property.publicName} /> : null}

      <section className="grid gap-5" aria-labelledby="rooms-title">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/50 pb-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Tại {property.publicName}</p><h2 className="mt-1 font-serif text-2xl sm:text-3xl" id="rooms-title">Những lựa chọn lưu trú</h2></div>
          <p className="text-sm text-muted-foreground">{products.length} lựa chọn</p>
        </div>
        {products.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border/70 p-5 text-sm leading-relaxed text-muted-foreground">Thông tin các lựa chọn lưu trú sẽ được cập nhật sớm.</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2" aria-label="Sản phẩm lưu trú">
            {products.map((product) => {
              const cover = product.media.find((item) => item.mediaType === "IMAGE") ?? product.media[0];
              const href = `/stays/${property.publicId}/rooms/${product.id}`;
              return (
                <li key={product.id}>
                  <article className="group h-full overflow-hidden rounded-xl border border-border/60 bg-card transition hover:border-primary/50">
                    <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <div className="relative aspect-[16/9] overflow-hidden bg-muted/10">
                        {cover?.mediaType === "IMAGE" ? <Image src={`/api/public/media/${cover.id}`} alt={`${product.publicName} — ảnh`} fill sizes="(max-width: 640px) 100vw, 50vw" unoptimized className="object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="flex size-full items-center justify-center text-sm text-muted-foreground">Chưa có ảnh đại diện</div>}
                        <span className="absolute left-3 top-3 bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground">{product.media.length} ảnh / video</span>
                      </div>
                      <div className="grid gap-3 p-4 sm:p-5">
                        <h3 className="font-serif text-2xl leading-tight">{product.publicName}</h3>
                        {product.description ? <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{product.description}</p> : null}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border/50 pt-3 text-sm text-muted-foreground">
                          <span>{product.maxGuests ?? "—"} khách</span><span>{product.bedrooms ?? "—"} phòng ngủ</span><span>{product.beds ?? "—"} giường</span>
                        </div>
                        <span className="text-sm font-medium text-primary">Xem chi tiết <span aria-hidden="true">↗</span></span>
                      </div>
                    </Link>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <footer className="border-t border-border/50 pt-5 text-xs text-muted-foreground">Thông tin được cung cấp bởi HH Travel. Liên hệ để được tư vấn thêm.</footer>
      <ContactCta about={property.publicName} />
      <SiteFooter />
    </main>
  );
}
