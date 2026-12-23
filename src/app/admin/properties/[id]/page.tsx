import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/server/auth/guard";
import { getAdminProperty, listAccommodationTypes, listAdminProducts } from "@/server/catalog";
import { deleteProductAction, setProductStatusAction } from "./actions";
import { ProductForm } from "./product-form";
import { ProductEditForm } from "./product-edit-form";
import { PriceForm } from "./price-form";
import { PropertyEditForm } from "./property-edit-form";
import { ConfirmButton, EditPanel } from "@/components/form";
import { dangerTextButtonClass, secondaryButtonClass } from "@/components/ui-classes";
import { ArrowLeftIcon, TrashIcon } from "@/components/icons";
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
    <main className="grid gap-8">
      <Link href="/admin/properties" className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeftIcon size={16} /> Danh sách cơ sở
      </Link>

      <section
        aria-labelledby="property-title"
        className="rounded-2xl border border-primary/30 border-l-4 border-l-primary bg-primary/5 p-5 shadow-sm sm:p-7"
      >
        <EditPanel
          editLabel="Chỉnh sửa thông tin cơ sở"
          form={
            <PropertyEditForm
              property={{
                id: property.id,
                typeId: property.typeId,
                publicName: property.publicName,
                searchKeywords: property.searchKeywords,
                province: property.province,
                ward: property.ward,
                exactAddress: property.exactAddress,
                description: property.description,
              }}
              types={types}
            />
          }
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Cơ sở lưu trú</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 id="property-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">{property.publicName}</h1>
              <StatusPill active={property.isActive} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {property.typeName} · {property.province}{property.ward ? ` · ${property.ward}` : ""}
            </p>
          </div>
          <dl className="mt-5 grid gap-4 border-t border-primary/15 pt-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sản phẩm</dt>
              <dd className="mt-1 font-medium">{products.length} sản phẩm</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Từ khoá tìm kiếm</dt>
              <dd className="mt-1 text-sm">{property.searchKeywords ?? "Chưa có"}</dd>
            </div>
            {property.exactAddress ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Địa chỉ nội bộ</dt>
                <dd className="mt-1 text-sm">{property.exactAddress}</dd>
              </div>
            ) : null}
            {property.description ? (
              <div className="sm:col-span-2">
                <dt className="sr-only">Mô tả</dt>
                <dd className="max-w-prose text-sm leading-relaxed text-muted-foreground">{property.description}</dd>
              </div>
            ) : null}
          </dl>
        </EditPanel>
      </section>

      <section className="grid gap-4" aria-labelledby="products-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="products-title" className="text-xl font-semibold">Sản phẩm lưu trú</h2>
            <p className="mt-1 text-sm text-muted-foreground">Thông tin, giá và trạng thái của từng phòng thuộc {property.publicName}.</p>
          </div>
          <p className="text-sm text-muted-foreground">{products.length} sản phẩm</p>
        </div>

        <ProductForm propertyId={id} />

        <div className="grid gap-5 border-l-2 border-border/60 pl-3 sm:pl-6">
          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-card p-6">
              <h3 className="font-semibold">Chưa có sản phẩm</h3>
              <p className="mt-1 text-sm text-muted-foreground">Thêm sản phẩm đầu tiên bằng nút “Thêm sản phẩm lưu trú” ở trên.</p>
            </div>
          ) : (
            <ul className="grid gap-5">
              {products.map((product) => (
                <li key={product.id}>
                  <article aria-labelledby={`product-${product.id}`} className="overflow-hidden rounded-xl border border-border/60 bg-background">
                    <header className="flex flex-col gap-3 border-b border-border/50 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Hạng phòng</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <h3 id={`product-${product.id}`} className="text-lg font-semibold">{product.publicName}</h3>
                          <span className="rounded-md bg-card px-2 py-1 text-xs font-medium ring-1 ring-border/70">Phòng {product.productName}</span>
                          <StatusPill active={product.isActive} small />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <form action={setProductStatusAction.bind(null, id, product.id, !product.isActive)}>
                          <button type="submit" className={secondaryButtonClass}>
                            {product.isActive ? "Tạm ẩn" : "Kích hoạt"}
                          </button>
                        </form>
                        <form action={deleteProductAction.bind(null, id, product.id)}>
                          <ConfirmButton
                            title={`Xoá sản phẩm “${product.publicName} · Phòng ${product.productName}”?`}
                            message="Sản phẩm sẽ biến mất khỏi khu vực quản trị, tra cứu nội bộ và trang công khai."
                            className={dangerTextButtonClass}
                          >
                            <TrashIcon size={16} /> Xoá
                          </ConfirmButton>
                        </form>
                      </div>
                    </header>

                    <div className="divide-y divide-border/50">
                      <ProductSection
                        title="Thông tin"
                        hint="Sức chứa, view và mô tả hiển thị cho khách."
                        edit={{
                          label: `Chỉnh sửa thông tin ${product.publicName} · Phòng ${product.productName}`,
                          form: (
                            <ProductEditForm
                              propertyId={id}
                              product={{
                                id: product.id,
                                productName: product.productName,
                                publicName: product.publicName,
                                view: product.view,
                                description: product.description,
                                maxGuests: product.maxGuests,
                                beds: product.beds,
                              }}
                            />
                          ),
                        }}
                      >
                        <dl className="grid gap-3 sm:grid-cols-3">
                          <ProductFact label="Sức chứa" value={product.maxGuests ? `${product.maxGuests} khách` : "—"} />
                          <ProductFact label="Số giường" value={product.beds ? `${product.beds} giường` : "—"} />
                          <ProductFact label="View" value={product.view ?? "—"} />
                        </dl>
                        {product.description ? <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{product.description}</p> : null}
                      </ProductSection>

                      <ProductSection
                        title="Giá mỗi đêm"
                        hint="Giá ngày thường và cuối tuần. Nhân viên xem được để báo giá; khách hàng không nhìn thấy."
                        edit={{
                          label: `Chỉnh sửa giá ${product.publicName} · Phòng ${product.productName}`,
                          form: <PriceForm propertyId={id} productId={product.id} weekdayPrice={product.weekdayPrice} weekendPrice={product.weekendPrice} />,
                        }}
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <PriceTile label="Ngày thường" value={product.weekdayPrice} />
                          <PriceTile label="Cuối tuần" value={product.weekendPrice} />
                        </div>
                      </ProductSection>

                      <ProductSection title="Giá ngày lễ, phụ thu, ưu đãi và mục khác" hint="Mỗi mục có nút Lưu riêng.">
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
                          extras={adjustments.extras.filter((item) => item.productId === product.id)}
                        />
                      </ProductSection>

                      <ProductSection title="Ảnh và video" hint="Ảnh đại diện hiển thị đầu tiên.">
                        <ProductMediaManager propertyId={id} productId={product.id} items={product.media} />
                      </ProductSection>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}

        </div>
      </section>
    </main>
  );
}

function StatusPill({ active, small = false }: { active: boolean; small?: boolean }) {
  return (
    <span className={`inline-flex w-fit shrink-0 items-center rounded-full font-medium ${small ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} ${active ? "bg-primary/10 text-primary" : "bg-muted/15 text-foreground"}`}>
      {active ? "Đang hoạt động" : "Đã tạm ẩn"}
    </span>
  );
}

/** A section of a product card. With `edit`, a pencil next to the title opens that edit form. */
function ProductSection({
  title,
  hint,
  edit,
  children,
}: {
  title: string;
  hint?: string;
  edit?: { label: string; form: React.ReactNode };
  children: React.ReactNode;
}) {
  const body = (
    <div className="grid gap-4">
      <div>
        <h4 className="text-sm font-semibold">{title}</h4>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
  return (
    <section className="p-4 sm:p-5">
      {edit ? <EditPanel editLabel={edit.label} form={edit.form}>{body}</EditPanel> : body}
    </section>
  );
}

function PriceTile({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{formatVnd(value)}</p>
    </div>
  );
}

function ProductFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Chưa có giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
