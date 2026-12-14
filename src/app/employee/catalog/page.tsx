import Link from "next/link";
import { employeeFilterSchema, listEmployeeCatalog } from "@/server/catalog";
import { nightlyPrices, parseDate } from "@/lib/pricing";
import { getWeekendDays } from "@/server/pricing-admin";
import { EmployeeCatalogResults, type StayRange } from "./catalog-results";

export const metadata = { title: "Tra cứu cơ sở lưu trú | HH Travel" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EmployeeCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = employeeFilterSchema.safeParse({
    q: first(params.q),
    province: first(params.province),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
  });
  const activeFilters = filters.success ? filters.data : {};
  const [results, weekendDays] = await Promise.all([
    filters.success ? listEmployeeCatalog(activeFilters) : Promise.resolve([]),
    getWeekendDays(),
  ]);

  const checkIn = first(params.checkIn) ?? "";
  const checkOut = first(params.checkOut) ?? "";
  let range: StayRange | undefined;
  let rangeError: string | null = null;
  if (checkIn || checkOut) {
    try {
      if (!parseDate(checkIn) || !parseDate(checkOut)) throw new Error("INVALID_RANGE");
      // Validate the range once (order and length); prices are computed per product.
      nightlyPrices(checkIn, checkOut, { weekdayPrice: 0, weekendPrice: 0, holidayPrices: [], weekendDays });
      range = { checkIn, checkOut, weekendDays };
    } catch (error) {
      rangeError =
        error instanceof Error && error.message === "RANGE_TOO_LONG"
          ? "Khoảng ngày tối đa 62 đêm."
          : "Chọn ngày nhận phòng và ngày trả phòng hợp lệ (ngày trả phải sau ngày nhận).";
    }
  }

  return (
    <main className="grid gap-7 pb-10">
      <header className="grid gap-3 border-b border-border/50 pb-6">
        <p className="eyebrow"><span /> Không gian làm việc</p>
        <h1 className="max-w-3xl font-serif text-3xl leading-tight tracking-tight text-balance sm:text-5xl">Tra cứu cơ sở <em className="text-primary">& sản phẩm.</em></h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Thông tin nội bộ để tư vấn chính xác: địa chỉ, media, giá theo đêm, phụ thu và ưu đãi. Chỉ tài khoản nhân viên đang hoạt động mới được truy cập.</p>
      </header>

      <section className="grid gap-4" aria-labelledby="filters-heading">
        <div>
          <h2 id="filters-heading" className="font-serif text-2xl">Tìm lựa chọn phù hợp</h2>
          <p className="mt-1 text-sm text-muted-foreground">Khoảng giá được áp dụng trên giá ngày thường.</p>
        </div>
        <form className="grid gap-3 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-2 xl:grid-cols-4 sm:p-5" method="get">
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="q">Từ khóa
            <input id="q" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="q" defaultValue={activeFilters.q ?? ""} maxLength={100} placeholder="Tên cơ sở, sản phẩm hoặc mã" />
          </label>
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="province">Tỉnh / thành phố
            <input id="province" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="province" defaultValue={activeFilters.province ?? ""} maxLength={100} placeholder="Ví dụ: Đà Nẵng" />
          </label>
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="minPrice">Giá ngày thường từ (VND)
            <input id="minPrice" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="minPrice" type="number" min="0" step="1" defaultValue={activeFilters.minPrice ?? ""} />
          </label>
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="maxPrice">Đến (VND)
            <input id="maxPrice" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="maxPrice" type="number" min="0" step="1" defaultValue={activeFilters.maxPrice ?? ""} />
          </label>
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="checkIn">Ngày nhận phòng (xem giá từng đêm)
            <input id="checkIn" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="checkIn" type="date" defaultValue={checkIn} />
          </label>
          <label className="grid content-start gap-2 text-sm font-medium" htmlFor="checkOut">Ngày trả phòng
            <input id="checkOut" className="min-h-12 rounded-md border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="checkOut" type="date" defaultValue={checkOut} />
          </label>
          <div className="flex flex-col gap-3 pt-1 sm:col-span-2 sm:flex-row xl:col-span-4">
            <button className="min-h-12 rounded-md bg-primary px-5 font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" type="submit">Tìm trong danh mục</button>
            <Link className="inline-flex min-h-12 items-center justify-center rounded-md border border-border px-5 text-sm font-medium hover:bg-muted/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="/employee/catalog">Xóa bộ lọc</Link>
          </div>
        </form>
        {rangeError ? <p className="text-sm text-destructive" role="alert">{rangeError}</p> : null}
        {!filters.success ? <p className="text-sm text-destructive" role="alert">{filters.error.issues[0]?.message ?? "Bộ lọc không hợp lệ. Hãy kiểm tra lại."}</p> : null}
      </section>

      <section className="grid gap-4" aria-labelledby="results-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border/50 pb-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Danh mục nội bộ</p><h2 id="results-heading" className="mt-1 font-serif text-2xl sm:text-3xl">Kết quả tra cứu</h2></div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{results.length} sản phẩm</p>
        </div>
        <EmployeeCatalogResults results={results} range={range} />
      </section>
    </main>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
