import Link from "next/link";
import { Field } from "@/components/form";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-classes";
import { employeeFilterSchema, listEmployeeCatalog } from "@/server/catalog";
import { getWeekendDays } from "@/server/pricing-admin";
import { EmployeeCatalogResults } from "./catalog-results";

export const metadata = { title: "Tra cứu cơ sở lưu trú | HH Travel" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EmployeeCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = employeeFilterSchema.safeParse({ q: first(params.q) });
  const activeFilters = filters.success ? filters.data : {};
  const [results, weekendDays] = await Promise.all([
    filters.success ? listEmployeeCatalog(activeFilters) : Promise.resolve([]),
    getWeekendDays(),
  ]);

  return (
    <main className="grid gap-7 pb-10">
      <header className="grid gap-2 border-b border-border/60 pb-6">
        <p className="text-sm font-medium text-muted-foreground">Không gian làm việc</p>
        <h1 className="text-3xl font-semibold tracking-tight">Tra cứu cơ sở và sản phẩm</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Thông tin nội bộ để tư vấn và báo giá: giá mỗi đêm, giá ngày lễ, phụ thu, ưu đãi, địa chỉ, hình ảnh, video, sức chứa, view và các ghi chú khác.
        </p>
      </header>

      <section className="grid gap-4" aria-labelledby="filters-heading">
        <h2 id="filters-heading" className="sr-only">Tìm kiếm</h2>
        <form role="search" className="grid gap-4 rounded-xl border border-border/60 bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-end sm:p-5" method="get">
          <Field label="Từ khoá" hint="Tên cơ sở, địa danh (Sapa, Sài Gòn…), hạng phòng, số phòng hoặc view. Không phân biệt dấu.">
            <input
              type="search"
              className={inputClass}
              name="q"
              defaultValue={activeFilters.q ?? ""}
              maxLength={100}
              placeholder="Ví dụ: Tam Đảo, Deluxe, hướng biển"
              autoComplete="off"
              enterKeyHint="search"
            />
          </Field>
          <div className="flex gap-2 sm:pb-6">
            <button className={primaryButtonClass} type="submit">Tìm kiếm</button>
            {activeFilters.q ? <Link className={secondaryButtonClass} href="/employee/catalog">Xoá</Link> : null}
          </div>
        </form>
        {!filters.success ? <p className="text-sm text-destructive" role="alert">Từ khoá quá dài. Hãy rút gọn lại.</p> : null}
      </section>

      <section className="grid gap-4" aria-labelledby="results-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border/60 pb-3">
          <h2 id="results-heading" className="text-xl font-semibold">
            {activeFilters.q ? `Kết quả cho “${activeFilters.q}”` : "Tất cả sản phẩm đang hoạt động"}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">{results.length} sản phẩm</p>
        </div>
        <EmployeeCatalogResults results={results} weekendDays={weekendDays} />
      </section>
    </main>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
