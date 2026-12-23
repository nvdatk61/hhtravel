import Link from "next/link";
import { requireRole } from "@/server/auth/guard";
import { listAccommodationTypes, listAdminProperties } from "@/server/catalog";
import { deletePropertyAction, setPropertyStatusAction } from "./actions";
import { ConfirmButton } from "@/components/form";
import { dangerTextButtonClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-classes";
import { TrashIcon } from "@/components/icons";
import { PropertyForm } from "./property-form";

export const metadata = { title: "Cơ sở lưu trú | HH Travel" };

export default async function AdminPropertiesPage() {
  await requireRole("ADMIN");
  const [properties, types] = await Promise.all([
    listAdminProperties(),
    listAccommodationTypes(),
  ]);
  const activeCount = properties.filter((property) => property.isActive).length;
  const totalProducts = properties.reduce((sum, property) => sum + property.productCount, 0);

  return (
    <main className="grid gap-8">
      <header className="flex flex-col gap-5 rounded-2xl border border-border/60 bg-card p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Quản lý danh mục</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Cơ sở lưu trú</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Theo dõi thông tin, trạng thái và sản phẩm của từng cơ sở.
          </p>
        </div>
        <Link href="/stays" className={secondaryButtonClass}>
          Xem trang công khai
        </Link>
      </header>

      <PropertyForm types={types} />

      <section aria-label="Tóm tắt danh mục" className="grid gap-3 sm:grid-cols-3">
        <Summary label="Tổng cơ sở" value={properties.length} />
        <Summary label="Đang hoạt động" value={activeCount} />
        <Summary label="Tổng sản phẩm" value={totalProducts} />
      </section>

      <section aria-labelledby="property-list-title" className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="property-list-title" className="text-xl font-semibold">Danh sách cơ sở</h2>
            <p className="mt-1 text-sm text-muted-foreground">Chọn một cơ sở để quản lý giá và sản phẩm.</p>
          </div>
          <p className="text-sm text-muted-foreground">{properties.length} cơ sở</p>
        </div>

        {properties.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-card p-6 sm:p-8">
            <h3 className="font-semibold">Chưa có cơ sở lưu trú</h3>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Tạo hồ sơ đầu tiên bằng nút “Thêm cơ sở lưu trú” ở trên. Sau đó bạn có thể thêm sản phẩm và thiết lập giá.
            </p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {properties.map((property) => (
              <li key={property.id}>
                <article className="grid gap-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-lg font-semibold">{property.publicName}</h3>
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${property.isActive ? "bg-primary/10 text-primary" : "bg-muted/20 text-muted-foreground"}`}>
                        {property.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}
                      </span>
                    </div>
                    {property.searchKeywords ? (
                      <p className="mt-1 truncate text-sm text-muted-foreground" title={property.searchKeywords}>
                        Từ khoá: {property.searchKeywords}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                      <span>{property.province}{property.ward ? ` · ${property.ward}` : ""}</span>
                      <span>{property.productCount} sản phẩm</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3 lg:border-0 lg:pt-0">
                    <Link href={`/admin/properties/${property.id}`} className={primaryButtonClass}>
                      Quản lý cơ sở
                    </Link>
                    <form action={setPropertyStatusAction.bind(null, property.id, !property.isActive)}>
                      <button className={secondaryButtonClass} type="submit">
                        {property.isActive ? "Tạm ẩn" : "Kích hoạt"}
                      </button>
                    </form>
                    <form action={deletePropertyAction.bind(null, property.id)}>
                      <ConfirmButton
                        title={`Xoá cơ sở “${property.publicName}”?`}
                        message="Cơ sở và các sản phẩm của nó sẽ biến mất khỏi khu vực quản trị, tra cứu nội bộ và trang công khai."
                        className={dangerTextButtonClass}
                      >
                        <TrashIcon size={16} /> Xoá
                      </ConfirmButton>
                    </form>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

    </main>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-xl border border-border/60 bg-card px-4 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{new Intl.NumberFormat("vi-VN").format(value)}</p>
    </article>
  );
}
