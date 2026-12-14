import Link from "next/link";
import { Field, ProvinceSelect, inputClass } from "@/components/form";
import { employeeFilterSchema, listEmployeeCatalog } from "@/server/catalog";
import { EmployeeCatalogResults } from "./catalog-results";

export const metadata = { title: "Tra cứu cơ sở lưu trú | HH Travel" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EmployeeCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = employeeFilterSchema.safeParse({
    q: first(params.q),
    province: first(params.province),
  });
  const activeFilters = filters.success ? filters.data : {};
  const results = filters.success ? await listEmployeeCatalog(activeFilters) : [];

  return (
    <main className="grid gap-7 pb-10">
      <header className="grid gap-3 border-b border-border/50 pb-6">
        <p className="eyebrow"><span /> Không gian làm việc</p>
        <h1 className="max-w-3xl font-serif text-3xl leading-tight tracking-tight text-balance sm:text-5xl">Tra cứu cơ sở <em className="text-primary">& sản phẩm.</em></h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Thông tin nội bộ để tư vấn: địa chỉ, hình ảnh, video, sức chứa, phụ thu và ưu đãi. Chỉ tài khoản nhân viên đang hoạt động mới được truy cập.</p>
      </header>

      <section className="grid gap-4" aria-labelledby="filters-heading">
        <h2 id="filters-heading" className="font-serif text-2xl">Tìm lựa chọn phù hợp</h2>
        <form className="grid gap-4 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end sm:p-5" method="get">
          <Field label="Từ khóa">
            <input className={inputClass} name="q" defaultValue={activeFilters.q ?? ""} maxLength={100} placeholder="Tên cơ sở, sản phẩm hoặc mã" />
          </Field>
          <Field label="Tỉnh / thành phố">
            <ProvinceSelect defaultValue={activeFilters.province} allLabel="Tất cả" />
          </Field>
          <div className="flex gap-2">
            <button className="min-h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" type="submit">Tìm kiếm</button>
            <Link className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="/employee/catalog">Xóa lọc</Link>
          </div>
        </form>
        {!filters.success ? <p className="text-sm text-destructive" role="alert">Bộ lọc không hợp lệ. Hãy kiểm tra lại.</p> : null}
      </section>

      <section className="grid gap-4" aria-labelledby="results-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border/50 pb-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Danh mục nội bộ</p><h2 id="results-heading" className="mt-1 font-serif text-2xl sm:text-3xl">Kết quả tra cứu</h2></div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{results.length} sản phẩm</p>
        </div>
        <EmployeeCatalogResults results={results} />
      </section>
    </main>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
