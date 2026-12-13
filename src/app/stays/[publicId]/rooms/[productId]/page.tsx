import Link from "next/link";
import { notFound } from "next/navigation";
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
    <main className="mx-auto grid max-w-3xl gap-6 px-5 py-10 sm:px-8">
      <header className="grid gap-3">
        <Link href={`/stays/${publicId}`} className="text-sm underline">← {product.propertyName}</Link>
        <p className="text-sm text-muted-foreground">{product.province}{product.ward ? ` · ${product.ward}` : ""}</p>
        <h1 className="text-3xl font-semibold text-balance">{product.productName}</h1>
        {product.description ? <p className="leading-relaxed text-muted-foreground">{product.description}</p> : null}
      </header>
      <ProductMediaGallery items={product.media} />
      <section className="grid gap-4 rounded-xl border border-border bg-card p-5" aria-labelledby="details-title">
        <h2 id="details-title" className="text-lg font-semibold">Thông tin lưu trú</h2>
        <p>{product.maxGuests ?? "—"} khách tối đa · {product.bedrooms ?? "—"} phòng ngủ · {product.beds ?? "—"} giường</p>
        <dl className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Giá ngày thường</dt><dd className="font-semibold">{formatVnd(product.weekdayPrice)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Giá cuối tuần</dt><dd className="font-semibold">{formatVnd(product.weekendPrice)}</dd></div>
        </dl>
      </section>
      <p className="text-sm leading-relaxed text-muted-foreground">Giá hiển thị là giá tham khảo theo đêm. Vui lòng liên hệ HH Travel để xác nhận ngày nghỉ lễ, phụ thu và tình trạng phòng.</p>
    </main>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Liên hệ để biết giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
