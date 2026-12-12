import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProperty } from "@/server/catalog";

export default async function PublicPropertyPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  const result = await getPublicProperty(publicId);
  if (!result) notFound();
  const { property, products } = result;

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8">
      <header className="grid gap-3">
        <Link href="/stays" className="text-sm underline">← Tất cả cơ sở</Link>
        <p className="text-sm text-muted-foreground">{property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}</p>
        <h1 className="text-3xl font-semibold text-balance">{property.publicName}</h1>
        {property.description ? <p className="max-w-3xl leading-relaxed text-muted-foreground">{property.description}</p> : null}
      </header>

      <section className="grid gap-4" aria-labelledby="rooms-title">
        <div><p className="text-sm text-muted-foreground">Lựa chọn tại cơ sở</p><h2 className="text-xl font-semibold" id="rooms-title">Sản phẩm lưu trú</h2></div>
        {products.length === 0 ? <p className="rounded-lg border border-border p-5 text-sm text-muted-foreground">Thông tin sản phẩm sẽ được cập nhật sớm.</p> : (
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map((product) => (
              <article className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5" key={product.id}>
                <div className="grid gap-2">
                  <h3 className="text-lg font-semibold"><Link href={`/stays/${property.publicId}/rooms/${product.id}`} className="hover:underline">{product.publicName}</Link></h3>
                  {product.description ? <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p> : null}
                  <p className="text-sm text-muted-foreground">{product.maxGuests ?? "—"} khách · {product.bedrooms ?? "—"} phòng ngủ · {product.beds ?? "—"} giường</p>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <p className="text-sm"><span className="font-semibold">{formatVnd(product.weekdayPrice)}</span><span className="text-muted-foreground"> / đêm ngày thường</span></p>
                  <Link className="rounded-md border border-border px-3 py-2 text-sm font-medium" href={`/stays/${property.publicId}/rooms/${product.id}`}>Chi tiết</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Liên hệ để biết giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
