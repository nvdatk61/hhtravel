import Image from "next/image";
import { nightlyPrices } from "@/lib/pricing";
import type { EmployeeCatalogRow } from "@/server/catalog";

export type StayRange = { checkIn: string; checkOut: string; weekendDays: number[] };

const KIND_LABEL = { HOLIDAY: "Ngày lễ", WEEKEND: "Cuối tuần", WEEKDAY: "Ngày thường" } as const;

export function EmployeeCatalogResults({ results, range }: { results: EmployeeCatalogRow[]; range?: StayRange }) {
  if (results.length === 0) {
    return (
      <div className="grid gap-2 rounded-xl border border-dashed border-border/70 px-5 py-10 text-center">
        <h3 className="font-serif text-2xl">Chưa tìm thấy lựa chọn phù hợp</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">Thử thay đổi từ khóa, địa điểm hoặc khoảng giá ngày thường.</p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5" aria-label="Kết quả tra cứu nội bộ">
      {results.map((row) => (
        <li key={row.productId}>
          <article className="overflow-hidden rounded-xl border border-border/70 bg-card">
            <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <MediaStrip items={row.media} title={row.productName} />
              <div className="grid content-start gap-5 p-4 sm:p-6">
                <header className="grid gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">{row.province}{row.ward ? ` · ${row.ward}` : ""}</p>
                    <span className="rounded-full border border-border/70 px-3 py-1 text-xs font-medium">{row.productCode}</span>
                  </div>
                  <div className="grid gap-1">
                    <p className="text-sm text-muted-foreground">{row.propertyName}</p>
                    <h3 className="font-serif text-2xl leading-tight text-balance sm:text-3xl">{row.productName}</h3>
                    <p className="text-sm text-muted-foreground">Tên công khai: {row.publicProductName}</p>
                  </div>
                  {row.description ? <p className="text-sm leading-relaxed text-muted-foreground">{row.description}</p> : null}
                </header>

                <dl className="grid grid-cols-2 gap-3 border-y border-border/50 py-4 text-sm sm:grid-cols-3">
                  <div><dt className="text-xs text-muted-foreground">Sức chứa</dt><dd className="mt-1 font-medium">{row.maxGuests ?? "—"} khách</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Phòng ngủ</dt><dd className="mt-1 font-medium">{row.bedrooms ?? "—"}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Giường</dt><dd className="mt-1 font-medium">{row.beds ?? "—"}</dd></div>
                </dl>

                <section className="grid gap-3" aria-label="Giá tham khảo">
                  <h4 className="text-sm font-semibold">Giá theo đêm</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <Price label="Ngày thường" value={row.weekdayPrice} />
                    <Price label="Cuối tuần" value={row.weekendPrice} />
                  </div>
                  {row.holidayPrices.length ? (
                    <ul className="grid gap-2" aria-label="Giá ngày lễ">
                      {row.holidayPrices.map((item, index) => (
                        <li key={`${item.name}-${item.startDate}-${index}`} className="flex flex-wrap items-start justify-between gap-2 border-t border-border/40 pt-2 text-sm">
                          <span><span className="font-medium">{item.name}</span><span className="block text-xs text-muted-foreground">{formatDate(item.startDate)} – {formatDate(item.endDate)}</span></span>
                          <span className="font-semibold">{formatVnd(item.price)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {range && row.weekdayPrice !== null && row.weekendPrice !== null ? (
                    <ul className="grid gap-1 border-t border-border/40 pt-3 text-sm" aria-label="Giá từng đêm trong khoảng ngày">
                      {nightlyPrices(range.checkIn, range.checkOut, {
                        weekdayPrice: row.weekdayPrice,
                        weekendPrice: row.weekendPrice,
                        holidayPrices: row.holidayPrices,
                        weekendDays: range.weekendDays,
                      }).map((night) => (
                        <li key={night.date} className="flex items-center justify-between gap-2">
                          <span>{formatDate(night.date)} <span className="text-xs text-muted-foreground">· {night.label ?? KIND_LABEL[night.kind]}</span></span>
                          <span className="font-semibold">{formatVnd(night.price)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>

                <div className="grid gap-4 sm:grid-cols-2">
                  <AdjustmentList title="Phụ thu" items={row.surcharges} />
                  <AdjustmentList title="Ưu đãi" items={row.promotions} />
                </div>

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

function Price({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-lg bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{formatVnd(value)}</p>
    </div>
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
            <li key={`${item.content}-${index}`} className="flex justify-between gap-3 text-sm">
              <span className="leading-relaxed text-muted-foreground">{item.content}</span>
              <span className="shrink-0 font-medium">{formatVnd(item.amount)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">Chưa cập nhật</p>}
    </section>
  );
}

function formatVnd(value: number | null) {
  return value === null ? "Chưa cập nhật" : `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}
