import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/server/auth/guard";
import { getAdminProperty, listAccommodationTypes, listAdminProducts } from "@/server/catalog";
import { deleteProductAction, setProductStatusAction } from "./actions";
import { ProductForm } from "./product-form";
import { ProductEditForm } from "./product-edit-form";
import { PriceForm } from "./price-form";
import { PropertyEditForm } from "./property-edit-form";
import { ConfirmButton } from "@/components/form";
import { ProductMediaManager } from "./product-media-manager";
import { ProductAdjustments } from "./product-adjustments";
import { getProductAdjustments, listHolidays } from "@/server/pricing-admin";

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

  const [allHolidays, adjustments] = await Promise.all([
    listHolidays(),
    getProductAdjustments(products.map((product) => product.id)),
  ]);
  const holidays = allHolidays.filter((holiday) => holiday.isActive);

  return (
    <main className="grid gap-7">
      <Link href="/admin/properties" className="w-fit text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        ← Danh sách cơ sở
      </Link>

      <section className="grid gap-5 rounded-2xl border border-border/50 bg-card p-5 sm:p-7" aria-labelledby="property-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}</p>
            <h1 id="property-title" className="mt-1 text-3xl font-semibold tracking-tight">{property.internalName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Tên công khai: {property.publicName}</p>
          </div>
          <span className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${property.isActive ? "bg-primary/10 text-primary" : "bg-muted/20 text-muted-foreground"}`}>
            {property.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}
          </span>
        </div>
        <div className="grid gap-3 border-t border-border/40 pt-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sản phẩm</p>
            <p className="mt-1 font-medium">{products.length} sản phẩm</p>
          </div>
          {property.exactAddress ? (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Địa chỉ nội bộ</p>
              <p className="mt-1 text-sm">{property.exactAddress}</p>
            </div>
          ) : null}
          {property.description ? <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-2">{property.description}</p> : null}
        </div>
      </section>

      <details className="group rounded-xl border border-border/50 bg-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block">Chỉnh sửa thông tin cơ sở</span>
            <span className="mt-1 block text-sm font-normal text-muted-foreground">Cập nhật tên, địa chỉ và mô tả hiển thị.</span>
          </span>
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="border-t border-border/40 p-4 sm:p-5">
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

      <section className="grid gap-4" aria-labelledby="products-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="products-title" className="text-xl font-semibold">Sản phẩm lưu trú</h2>
            <p className="mt-1 text-sm text-muted-foreground">Thông tin, giá và trạng thái của từng sản phẩm.</p>
          </div>
          <p className="text-sm text-muted-foreground">{products.length} sản phẩm</p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-card p-6">
            <h3 className="font-semibold">Chưa có sản phẩm</h3>
            <p className="mt-1 text-sm text-muted-foreground">Thêm sản phẩm đầu tiên ở biểu mẫu bên dưới.</p>
          </div>
        ) : (
          <ul className="grid gap-5">
            {products.map((product) => (
              <li key={product.id}>
                <article className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm">
                  <header className="flex flex-col gap-3 border-b border-border/40 bg-muted/5 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-background px-2 py-1 font-mono text-xs text-muted-foreground ring-1 ring-border/60">{product.productCode}</span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${product.isActive ? "bg-primary/10 text-primary" : "bg-muted/20 text-muted-foreground"}`}>
                          {product.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold">{product.publicName}</h3>
                      <p className="text-sm text-muted-foreground">Tên nội bộ: {product.productName}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <form action={setProductStatusAction.bind(null, id, product.id, !product.isActive)}>
                        <button className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border/60 bg-background px-3 text-sm font-medium transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" type="submit">
                          {product.isActive ? "Tạm ẩn" : "Kích hoạt"}
                        </button>
                      </form>
                      <form action={deleteProductAction.bind(null, id, product.id)}>
                        <ConfirmButton message="Lưu trữ sản phẩm này? Sản phẩm sẽ biến mất khỏi danh sách quản trị và trang công khai." className="inline-flex min-h-10 items-center justify-center rounded-lg px-3 text-sm font-medium text-destructive underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Lưu trữ</ConfirmButton>
                      </form>
                    </div>
                  </header>

                  <div className="divide-y divide-border/40">
                    <ProductSection title="Thông tin" hint="Sức chứa và mô tả hiển thị cho khách.">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <ProductFact label="Sức chứa" value={`${product.maxGuests ?? "—"} khách`} />
                        <ProductFact label="Phòng ngủ" value={`${product.bedrooms ?? "—"} phòng`} />
                        <ProductFact label="Số giường" value={`${product.beds ?? "—"} giường`} />
                      </div>
                      {product.description ? <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p> : null}
                      <details className="group/edit rounded-lg border border-border/50 bg-background">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                          Chỉnh sửa thông tin
                          <span aria-hidden="true" className="text-muted-foreground transition-transform group-open/edit:rotate-45">+</span>
                        </summary>
                        <div className="border-t border-border/40 p-4">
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
                    </ProductSection>

                    <ProductSection title="Giá mỗi đêm" hint="Giá ngày thường và cuối tuần. Nhân viên không nhìn thấy các mức giá này.">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <PriceTile label="Ngày thường" value={product.weekdayPrice} />
                        <PriceTile label="Cuối tuần" value={product.weekendPrice} />
                      </div>
                      <details className="group/price rounded-lg border border-border/50 bg-background">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                          Chỉnh sửa giá
                          <span aria-hidden="true" className="text-muted-foreground transition-transform group-open/price:rotate-45">+</span>
                        </summary>
                        <div className="border-t border-border/40 p-4">
                          <PriceForm propertyId={id} productId={product.id} weekdayPrice={product.weekdayPrice} weekendPrice={product.weekendPrice} />
                        </div>
                      </details>
                    </ProductSection>

                    <ProductSection title="Giá ngày lễ, phụ thu và ưu đãi" hint="Mỗi mục có nút Lưu riêng.">
                      <ProductAdjustments
                        propertyId={id}
                        productId={product.id}
                        holidays={holidays}
                        holidayPrices={Object.fromEntries(
                          adjustments.holidayPrices
                            .filter((item) => item.productId === product.id)
                            .map((item) => [item.holidayId, item.price]),
                        )}
                        surcharges={adjustments.surcharges.filter((item) => item.productId === product.id)}
                        promotions={adjustments.promotions.filter((item) => item.productId === product.id)}
                      />
                    </ProductSection>

                    <ProductSection title="Ảnh và video" hint="Ảnh đầu tiên là ảnh đại diện.">
                      <ProductMediaManager propertyId={id} productId={product.id} items={product.media} />
                    </ProductSection>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ProductForm propertyId={id} />
    </main>
  );
}

function ProductSection({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 p-4 sm:p-5">
      <div>
        <h4 className="text-sm font-semibold">{title}</h4>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

function PriceTile({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-xl border border-border/50 bg-background p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{formatVnd(value)}</p>
    </div>
  );
}

function ProductFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Chưa có giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
