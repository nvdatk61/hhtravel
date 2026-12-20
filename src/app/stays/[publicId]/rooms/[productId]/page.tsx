import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/app/contact-cta";
import { ArrowLeftIcon } from "@/components/icons";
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
    <main>
      <section className="destinations page-band">
        <header className="section-wrap page-heading">
          <Link href={`/stays/${publicId}`} className="back-link"><ArrowLeftIcon size={16} /> {product.propertyName}</Link>
          <p className="eyebrow"><span /> {product.province}{product.ward ? ` · ${product.ward}` : ""}</p>
          <h1>{product.productName}</h1>
          {product.description ? <p className="page-lead">{product.description}</p> : null}
        </header>
      </section>
      <div className="section-wrap page-body grid gap-8">
        <ProductMediaGallery items={product.media} title={product.productName} />
      <section className="grid gap-4 rounded-xl border border-border/70 bg-card p-4 sm:p-6" aria-labelledby="details-title">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{product.propertyName}</p>
          <h2 id="details-title" className="mt-1 font-serif text-2xl sm:text-3xl">Thông tin lưu trú</h2>
        </div>
        <dl className="grid grid-cols-1 gap-3 border-t border-border/50 pt-4 sm:grid-cols-3">
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">Sức chứa</dt><dd className="mt-1 font-medium">{product.maxGuests ? `${product.maxGuests} khách` : "—"}</dd></div>
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">Giường</dt><dd className="mt-1 font-medium">{product.beds ? `${product.beds} giường` : "—"}</dd></div>
          <div className="rounded-lg bg-background p-3"><dt className="text-xs text-muted-foreground">View</dt><dd className="mt-1 font-medium">{product.view ?? "—"}</dd></div>
        </dl>
      </section>
      <ContactCta about={`${product.propertyName} — ${product.productName}`} />
      </div>
    </main>
  );
}
