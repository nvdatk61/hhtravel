import Link from "next/link";
import { Field, MoneyInput } from "@/components/form";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-classes";
import { employeeFilterSchema, listEmployeeCatalog } from "@/server/catalog";
import { getWeekendDays } from "@/server/pricing-admin";
import { EmployeeCatalogResults } from "./catalog-results";

export const metadata = { title: "Tra cứu cơ sở lưu trú | HH Travel" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EmployeeCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = { q: first(params.q), minPrice: first(params.minPrice), maxPrice: first(params.maxPrice) };
  const filters = employeeFilterSchema.safeParse(raw);
  const activeFilters = filters.success ? filters.data : {};
  const hasFilters = Boolean(activeFilters.q) || activeFilters.minPrice !== undefined || activeFilters.maxPrice !== undefined;
  const formError = filters.success ? null : filters.error.issues[0]?.message;
  // Keep what was typed in the price boxes even when it was rejected.
  const priceDefault = (value: string | undefined) => (value && /^\d+$/.test(value) ? Number(value) : null);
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
        <form role="search" className="grid gap-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end" method="get">
          <Field label="Tìm kiếm" className="sm:col-span-2 lg:col-span-1">
            <input
              type="search"
              className={inputClass}
              name="q"
              defaultValue={raw.q ?? ""}
              maxLength={100}
              placeholder="Ví dụ: Tam Đảo, Deluxe, hướng biển"
              autoComplete="off"
              enterKeyHint="search"
            />
          </Field>
          <Field label="Giá từ (mỗi đêm)">
            <MoneyInput name="minPrice" defaultValue={priceDefault(raw.minPrice)} placeholder="Ví dụ: 500.000" />
          </Field>
          <Field label="Giá đến (mỗi đêm)">
            <MoneyInput name="maxPrice" defaultValue={priceDefault(raw.maxPrice)} placeholder="Ví dụ: 2.000.000" />
          </Field>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
            <button className={primaryButtonClass} type="submit">Tìm kiếm</button>
            {hasFilters || !filters.success ? <Link className={secondaryButtonClass} href="/employee/catalog">Xoá</Link> : null}
          </div>
          <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">
            Tìm theo tên cơ sở, địa danh (Sapa, Sài Gòn…), hạng phòng, số phòng hoặc view, không phân biệt dấu. Khoảng giá so với giá ngày thường hoặc cuối tuần; để trống nếu không giới hạn.
          </p>
        </form>
        {formError ? <p className="text-sm text-destructive" role="alert">{formError}</p> : null}
      </section>

      <section className="grid gap-4" aria-labelledby="results-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border/60 pb-3">
          <h2 id="results-heading" className="text-xl font-semibold">
            {hasFilters ? resultTitle(activeFilters) : "Tất cả sản phẩm đang hoạt động"}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">{results.length} sản phẩm</p>
        </div>
        <EmployeeCatalogResults results={results} weekendDays={weekendDays} />
      </section>
    </main>
  );
}

const vnd = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;

function resultTitle({ q, minPrice, maxPrice }: { q?: string; minPrice?: number; maxPrice?: number }) {
  const parts: string[] = [];
  if (q) parts.push(`“${q}”`);
  if (minPrice !== undefined && maxPrice !== undefined) parts.push(`giá ${vnd(minPrice)} – ${vnd(maxPrice)}`);
  else if (minPrice !== undefined) parts.push(`giá từ ${vnd(minPrice)}`);
  else if (maxPrice !== undefined) parts.push(`giá đến ${vnd(maxPrice)}`);
  return `Kết quả cho ${parts.join(", ")}`;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
