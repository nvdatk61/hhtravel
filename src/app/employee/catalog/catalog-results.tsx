import Image from "next/image";
import type { EmployeeCatalogRow } from "@/server/catalog";

const vnd = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
const DAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const formatDate = (value: string) => value.split("-").reverse().join("/");

export function EmployeeCatalogResults({
  results,
  weekendDays,
}: {
  results: EmployeeCatalogRow[];
  /** 0 = Sunday … 6 = Saturday, from the admin settings. */
  weekendDays: number[];
}) {
  const weekendLabel = weekendDays.map((day) => DAY_LABELS[day]).join(", ");
  if (results.length === 0) {
    return (
      <div className="grid gap-2 rounded-xl border border-dashed border-border/70 px-5 py-10 text-center">
        <h3 className="text-lg font-semibold">Chưa tìm thấy lựa chọn phù hợp</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">Thử một tên gọi khác của địa danh, hoặc bỏ bớt từ khoá.</p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5" aria-label="Kết quả tra cứu nội bộ">
      {results.map((row) => (
        <li key={row.productId}>
          <article className="overflow-hidden rounded-xl border border-border/60 bg-card">
            <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <MediaStrip items={row.media} title={`${row.roomClass} · Phòng ${row.roomNumber}`} />
              <div className="grid content-start gap-5 p-4 sm:p-6">
                <header className="grid gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">{row.province}{row.ward ? ` · ${row.ward}` : ""}</p>
                    <span className="rounded-md bg-background px-2.5 py-1 text-xs font-medium ring-1 ring-border/70">Phòng {row.roomNumber}</span>
                  </div>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium text-primary">{row.propertyName}</p>
                    <h3 className="text-2xl font-semibold leading-tight tracking-tight text-balance">{row.roomClass}</h3>
                    {row.searchKeywords ? <p className="text-xs text-muted-foreground">Từ khoá: {row.searchKeywords}</p> : null}
                  </div>
                  {row.description ? <p className="text-sm leading-relaxed text-muted-foreground">{row.description}</p> : null}
                </header>

                <dl className="grid grid-cols-2 gap-3 border-y border-border/50 py-4 text-sm sm:grid-cols-3">
                  <div><dt className="text-xs text-muted-foreground">Sức chứa</dt><dd className="mt-1 font-medium">{row.maxGuests ? `${row.maxGuests} khách` : "—"}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Giường</dt><dd className="mt-1 font-medium">{row.beds ?? "—"}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">View</dt><dd className="mt-1 font-medium">{row.view ?? "—"}</dd></div>
                </dl>

                <section className="grid gap-3" aria-label="Giá mỗi đêm">
                  <h4 className="text-sm font-semibold">Giá mỗi đêm</h4>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <PriceTile label="Ngày thường" value={row.weekdayPrice} />
                    <PriceTile label={`Cuối tuần (${weekendLabel})`} value={row.weekendPrice} />
                  </dl>
                  {row.holidayPrices.length ? (
                    <dl className="grid gap-1.5 text-sm">
                      {row.holidayPrices.map((holiday) => (
                        <div key={`${holiday.name}-${holiday.startDate}`} className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <dt>
                            <span className="font-medium">{holiday.name}</span>{" "}
                            <span className="text-muted-foreground">({formatDate(holiday.startDate)} – {formatDate(holiday.endDate)})</span>
                          </dt>
                          <dd className="font-semibold tabular-nums">{vnd(holiday.price)}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  <p className="text-xs text-muted-foreground">Giá ngày lễ áp dụng trước, sau đó đến giá cuối tuần, còn lại là giá ngày thường.</p>
                </section>

                <div className="grid gap-4 sm:grid-cols-2">
                  <AdjustmentList title="Phụ thu" items={row.surcharges} />
                  <AdjustmentList title="Ưu đãi" items={row.promotions} />
                </div>

                {row.extras.length ? (
                  <section className="grid gap-2" aria-label="Mục khác">
                    <h4 className="text-sm font-semibold">Mục khác</h4>
                    <dl className="grid gap-1.5 text-sm">
                      {row.extras.map((extra, index) => (
                        <div key={`${extra.label}-${index}`} className="grid gap-x-3 sm:grid-cols-[10rem_1fr]">
                          <dt className="font-medium">{extra.label}</dt>
                          <dd className="leading-relaxed text-muted-foreground">{extra.content}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ) : null}

                {row.exactAddress ? (
                  <div className="rounded-lg border border-border/50 bg-background p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Địa chỉ nội bộ</p>
                    <p className="mt-1 break-words text-sm leading-relaxed">{row.exactAddress}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

function MediaStrip({ items, title }: { items: EmployeeCatalogRow["media"]; title: string }) {
  if (items.length === 0) {
    return <div className="flex min-h-40 items-center justify-center bg-muted/10 px-6 text-center text-sm text-muted-foreground lg:min-h-full">Chưa có ảnh hoặc video</div>;
  }

  return (
    <ul className="grid grid-cols-2 gap-px self-start overflow-hidden bg-border/50 lg:grid-cols-1" aria-label={`Ảnh và video nội bộ của ${title}`}>
      {items.slice(0, 4).map((item, index) => (
        <li key={item.id} className="relative aspect-[4/3] min-w-0 bg-muted/10 lg:aspect-[16/9]">
          {item.mediaType === "IMAGE" ? (
            <Image src={`/api/public/media/${item.id}`} alt={`${title} — hình ${index + 1}`} fill sizes="(max-width: 1024px) 50vw, 40vw" unoptimized className="object-cover" />
          ) : (
            <video src={`/api/public/media/${item.id}`} controls preload="metadata" className="size-full object-cover" aria-label={`${title} — video ${index + 1}`} />
          )}
        </li>
      ))}
      {items.length > 4 ? <li className="col-span-2 px-3 py-2 text-center text-xs text-muted-foreground lg:col-span-1">Còn {items.length - 4} tệp media khác</li> : null}
    </ul>
  );
}

function AdjustmentList({
  title,
  items,
}: {
  title: string;
  items: EmployeeCatalogRow["surcharges"];
}) {
  return (
    <section className="grid content-start gap-2" aria-label={title}>
      <h4 className="text-sm font-semibold">{title}</h4>
      {items.length ? (
        <ul className="grid gap-2">
          {items.map((item, index) => (
            <li key={`${item.content}-${index}`} className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <span className="leading-relaxed text-muted-foreground">{item.content}</span>
              <span className="font-semibold tabular-nums">{vnd(item.amount)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">Chưa cập nhật</p>}
    </section>
  );
}

function PriceTile({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-lg border border-border/60 bg-background p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums">{value === null ? "Chưa có giá" : vnd(value)}</dd>
    </div>
  );
}
