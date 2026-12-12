import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/server/auth/guard";
import { getAdminProperty, listAccommodationTypes, listAdminProducts } from "@/server/catalog";
import { deleteProductAction, setProductStatusAction } from "./actions";
import { ProductForm } from "./product-form";
import { ProductEditForm } from "./product-edit-form";
import { PriceForm } from "./price-form";
import { PropertyEditForm } from "./property-edit-form";

export default async function AdminPropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");
  const { id: rawId } = await params;
  const id = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();

  const [property, products, types] = await Promise.all([
    getAdminProperty(id),
    listAdminProducts(id),
    listAccommodationTypes(),
  ]);
  if (!property) notFound();

  return (
    <main className="grid gap-8">
      <header className="grid gap-2">
        <Link href="/admin/properties" className="text-sm underline">← Quay lại danh sách cơ sở</Link>
        <p className="text-sm text-muted-foreground">{property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}</p>
        <h1 className="text-2xl font-semibold">{property.internalName}</h1>
        <p className="text-muted-foreground">Tên hiển thị: {property.publicName} · {property.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}</p>
        {property.exactAddress ? <p className="text-sm">Địa chỉ nội bộ: {property.exactAddress}</p> : null}
        {property.description ? <p className="max-w-2xl text-sm leading-relaxed">{property.description}</p> : null}
      </header>

      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-medium">Sửa thông tin cơ sở</summary>
        <div className="mt-4">
          <PropertyEditForm
            property={{
              id: property.id,
              typeId: property.typeId,
              internalName: property.internalName,
              publicName: property.publicName,
              province: property.province,
              ward: property.ward,
              exactAddress: property.exactAddress,
              description: property.description,
            }}
            types={types}
          />
        </div>
      </details>

      <section className="grid gap-3" aria-labelledby="products-title">
        <h2 id="products-title" className="text-lg font-semibold">Sản phẩm lưu trú</h2>
        {products.length === 0 ? <p className="rounded-lg border border-border p-5 text-sm text-muted-foreground">Chưa có sản phẩm trong cơ sở này.</p> : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="p-3 font-medium">Mã / tên</th><th className="p-3 font-medium">Tên công khai</th><th className="p-3 font-medium">Sức chứa</th><th className="p-3 font-medium">Ngày thường</th><th className="p-3 font-medium">Cuối tuần</th><th className="p-3 font-medium">Trạng thái</th><th className="p-3 font-medium">Thao tác</th></tr></thead>
              {products.map((product) => (
            <tbody key={product.id}>
              <tr className="border-t border-border">
                <td className="p-3"><span className="font-medium">{product.productCode}</span><br />{product.productName}</td>
                <td className="p-3">{product.publicName}</td>
                <td className="p-3">{product.maxGuests ?? "—"} khách · {product.bedrooms ?? "—"} phòng · {product.beds ?? "—"} giường</td>
                <td className="p-3">{formatVnd(product.weekdayPrice)}</td>
                <td className="p-3">{formatVnd(product.weekendPrice)}<PriceForm propertyId={id} productId={product.id} weekdayPrice={product.weekdayPrice} weekendPrice={product.weekendPrice} /></td>
                <td className="p-3">{product.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}</td>
                <td className="p-3"><div className="flex gap-3">
                  <form action={setProductStatusAction.bind(null, id, product.id, !product.isActive)}><button className="underline" type="submit">{product.isActive ? "Tạm ẩn" : "Kích hoạt"}</button></form>
                  <form action={deleteProductAction.bind(null, id, product.id)}><button className="text-destructive underline" type="submit">Lưu trữ</button></form>
                </div></td>
              </tr>
              <tr className="border-t border-border/70">
                <td className="px-3 py-2" colSpan={7}>
                  <details>
                    <summary className="w-fit cursor-pointer text-sm underline">Sửa thông tin sản phẩm</summary>
                    <div className="mt-3">
                      <ProductEditForm
                        propertyId={id}
                        product={{
                          id: product.id,
                          productCode: product.productCode,
                          productName: product.productName,
                          publicName: product.publicName,
                          description: product.description,
                          maxGuests: product.maxGuests,
                          bedrooms: product.bedrooms,
                          beds: product.beds,
                        }}
                      />
                    </div>
                  </details>
                </td>
              </tr>
            </tbody>
          ))}
            </table>
          </div>
        )}
      </section>

      <ProductForm propertyId={id} />
    </main>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Chưa có giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
