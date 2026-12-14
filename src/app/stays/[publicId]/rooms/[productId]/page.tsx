import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/app/contact-cta";
import { SiteFooter } from "@/app/site-footer";
import { getPublicProduct } from "@/server/catalog";
import { ProductMediaGallery } from "./product-media-gallery";

export default async function PublicProductPage({
  params,
}: {
  params: Promise<{ publicId: string; productId: string }>;
}) {
  const { publicId, productId: rawProductId } = await params;
  const productId = Number.parseInt(rawProductId, 10);
  if (!Number.isSafeInteger(productId) || productId <= 0) notFound();
  const product = await getPublicProduct(publicId, productId);
  if (!product) notFound();

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl content-start gap-8 px-5 py-8 sm:px-8 sm:py-12">
      <header className="grid gap-4 border-b border-border/50 pb-7">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="wordmark text-foreground" aria-label="HH Travel, về trang chủ">
            <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
          </Link>
          <Link href={`/stays/${publicId}`} className="text-right text-sm font-medium text-muted-foreground underline-offset-4 hover:underline">← {product.propertyName}</Link>
        </div>
        <div className="grid gap-3 pt-2">
          <p className="eyebrow"><span /> {product.province}{product.ward ? ` · ${product.ward}` : ""}</p>
          <h1 className="max-w-4xl font-serif text-4xl leading-none tracking-tight text-balance sm:text-6xl">{product.productName}</h1>
          {product.description ? <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{product.description}</p> : null}
        </div>
      </header>
      <ProductMediaGallery items={product.media} title={product.productName} />
      <section className="grid gap-4 rounded-xl border border-border/70 bg-card p-4 sm:p-6" aria-labelledby="details-title">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{product.propertyName}</p>
          <h2 id="details-title" className="mt-1 font-serif text-2xl sm:text-3xl">Thông tin lưu trú</h2>
        </div>
        <dl className="grid grid-cols-1 gap-3 border-t border-border/50 pt-4 sm:grid-cols-3">
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">Sức chứa</dt><dd className="mt-1 font-medium">{product.maxGuests ?? "—"} khách</dd></div>
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">Phòng ngủ</dt><dd className="mt-1 font-medium">{product.bedrooms ?? "—"} phòng</dd></div>
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">Giường</dt><dd className="mt-1 font-medium">{product.beds ?? "—"} giường</dd></div>
        </dl>
      </section>
      <ContactCta about={`${product.propertyName} — ${product.productName}`} />
      <SiteFooter />
    </main>
  );
}
