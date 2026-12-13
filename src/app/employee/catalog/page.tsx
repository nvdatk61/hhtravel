import { employeeFilterSchema, listEmployeeCatalog } from "@/server/catalog";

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
  const results = await listEmployeeCatalog(activeFilters);

  return (
    <main className="grid gap-6">
      <header>
        <p className="text-sm text-muted-foreground">Không gian làm việc</p>
        <h1 className="text-2xl font-semibold">Tra cứu cơ sở & sản phẩm</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Tìm theo tên, mã sản phẩm, địa điểm hoặc khoảng giá ngày thường. Nhân viên có thể xem thông tin địa chỉ nội bộ để hỗ trợ tư vấn.</p>
      </header>

      <form className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4" method="get">
        <label className="grid gap-1 text-sm">Từ khóa
          <input className="rounded-md border border-input bg-background px-3 py-2" name="q" defaultValue={activeFilters.q ?? ""} placeholder="Tên hoặc mã sản phẩm" />
        </label>
        <label className="grid gap-1 text-sm">Tỉnh / thành phố
          <input className="rounded-md border border-input bg-background px-3 py-2" name="province" defaultValue={activeFilters.province ?? ""} />
        </label>
        <label className="grid gap-1 text-sm">Giá ngày thường từ (VND)
          <input className="rounded-md border border-input bg-background px-3 py-2" name="minPrice" type="number" min="0" step="1" defaultValue={activeFilters.minPrice ?? ""} />
        </label>
        <label className="grid gap-1 text-sm">Đến (VND)
          <input className="rounded-md border border-input bg-background px-3 py-2" name="maxPrice" type="number" min="0" step="1" defaultValue={activeFilters.maxPrice ?? ""} />
        </label>
        <div className="flex items-end gap-3 lg:col-span-4">
          <button className="rounded-md bg-primary px-4 py-2 text-primary-foreground" type="submit">Tìm kiếm</button>
          <a className="rounded-md border border-border px-4 py-2" href="/employee/catalog">Xóa bộ lọc</a>
        </div>
      </form>

      <section aria-live="polite" className="grid gap-3">
        <h2 className="text-lg font-semibold">{results.length} sản phẩm phù hợp</h2>
        {results.length === 0 ? <p className="rounded-lg border border-border p-5 text-sm text-muted-foreground">Không tìm thấy sản phẩm đang hoạt động phù hợp với bộ lọc.</p> : (
          <>
            <ul className="grid gap-3 md:hidden" aria-label="Kết quả tra cứu">
              {results.map((row) => (
                <li key={row.productId}>
                  <article className="grid gap-4 rounded-xl border border-border bg-card p-4">
                    <header className="grid gap-1">
                      <p className="text-xs font-medium text-muted-foreground">{row.propertyName} · {row.province}{row.ward ? ` · ${row.ward}` : ""}</p>
                      <h3 className="text-base font-semibold leading-snug">{row.productName}</h3>
                      <p className="text-sm text-muted-foreground">{row.productCode} · {row.publicProductName}</p>
                    </header>
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border/60 pt-3 text-sm">
                      <div className="min-w-0">
                        <dt className="text-xs text-muted-foreground">Địa chỉ nội bộ</dt>
                        <dd className="mt-1 break-words">{row.exactAddress ?? "Chưa cập nhật"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Sức chứa</dt>
                        <dd className="mt-1">{row.maxGuests ?? "—"} khách · {row.bedrooms ?? "—"} phòng · {row.beds ?? "—"} giường</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Ngày thường</dt>
                        <dd className="mt-1 font-semibold">{formatVnd(row.weekdayPrice)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Cuối tuần</dt>
                        <dd className="mt-1 font-semibold">{formatVnd(row.weekendPrice)}</dd>
                      </div>
                    </dl>
                  </article>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground"><tr><th className="p-3 font-medium">Cơ sở</th><th className="p-3 font-medium">Sản phẩm</th><th className="p-3 font-medium">Địa điểm</th><th className="p-3 font-medium">Địa chỉ nội bộ</th><th className="p-3 font-medium">Sức chứa</th><th className="p-3 font-medium">Ngày thường</th><th className="p-3 font-medium">Cuối tuần</th></tr></thead>
                <tbody>
                  {results.map((row) => (
                    <tr className="border-t border-border" key={row.productId}>
                      <td className="p-3"><span className="font-medium">{row.propertyName}</span><br /><span className="text-muted-foreground">{row.publicPropertyName}</span></td>
                      <td className="p-3"><span className="font-medium">{row.productCode} · {row.productName}</span><br />{row.publicProductName}</td>
                      <td className="p-3">{row.province}{row.ward ? ` · ${row.ward}` : ""}</td>
                      <td className="p-3">{row.exactAddress ?? "Chưa cập nhật"}</td>
                      <td className="p-3">{row.maxGuests ?? "—"} khách · {row.bedrooms ?? "—"} phòng · {row.beds ?? "—"} giường</td>
                      <td className="p-3">{formatVnd(row.weekdayPrice)}</td>
                      <td className="p-3">{formatVnd(row.weekendPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatVnd(value: number | null) {
  return value === null ? "Chưa có giá" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}
