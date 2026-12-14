"use client";

import { useActionState } from "react";
import {
  addAdjustmentAction,
  deleteAdjustmentAction,
  setHolidayPriceAction,
  type AdjustmentState,
} from "./adjustment-actions";

type Adjustment = { id: number; content: string; amount: number };
type Holiday = { id: number; name: string; startDate: string; endDate: string };

const field =
  "min-h-10 rounded-lg border border-input/60 bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30";
const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)} ₫`;

export function ProductAdjustments({
  propertyId,
  productId,
  holidays,
  holidayPrices,
  surcharges,
  promotions,
}: {
  propertyId: number;
  productId: number;
  holidays: Holiday[];
  holidayPrices: Record<number, number>;
  surcharges: Adjustment[];
  promotions: Adjustment[];
}) {
  return (
    <div className="grid gap-5 border-t border-border/40 pt-4">
      <section aria-label="Giá ngày lễ" className="grid gap-2">
        <h4 className="text-sm font-semibold">Giá ngày lễ</h4>
        {holidays.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có kỳ nghỉ nào đang bật.</p>
        ) : (
          <ul className="grid gap-2">
            {holidays.map((h) => (
              <HolidayPriceRow
                key={`${h.id}-${holidayPrices[h.id] ?? ""}`}
                propertyId={propertyId}
                productId={productId}
                holiday={h}
                price={holidayPrices[h.id]}
              />
            ))}
          </ul>
        )}
      </section>
      <AdjustmentList kind="surcharge" title="Phụ thu" items={surcharges} propertyId={propertyId} productId={productId} />
      <AdjustmentList kind="promotion" title="Ưu đãi" items={promotions} propertyId={propertyId} productId={productId} />
    </div>
  );
}

function HolidayPriceRow({
  propertyId,
  productId,
  holiday,
  price,
}: {
  propertyId: number;
  productId: number;
  holiday: Holiday;
  price: number | undefined;
}) {
  const [state, action, pending] = useActionState<AdjustmentState, FormData>(
    setHolidayPriceAction.bind(null, propertyId, productId, holiday.id),
    {},
  );
  return (
    <li>
      <form action={action} className="flex flex-wrap items-center gap-2">
        <span className="min-w-48 text-sm">
          {holiday.name} <span className="text-muted-foreground">({holiday.startDate} → {holiday.endDate})</span>
        </span>
        <input
          name="price"
          type="number"
          min="0"
          step="1"
          defaultValue={price ?? ""}
          placeholder="Dùng giá thường"
          aria-label={`Giá ${holiday.name}`}
          className={`${field} w-44`}
        />
        <button disabled={pending} className="min-h-10 rounded-lg border border-border/60 px-3 text-sm font-medium hover:bg-accent/15 disabled:opacity-60">
          Lưu
        </button>
        {state.error && <span className="text-xs text-destructive" role="alert">{state.error}</span>}
        {state.success && <span className="text-xs" role="status">{state.success}</span>}
      </form>
    </li>
  );
}

function AdjustmentList({
  kind,
  title,
  items,
  propertyId,
  productId,
}: {
  kind: "surcharge" | "promotion";
  title: string;
  items: Adjustment[];
  propertyId: number;
  productId: number;
}) {
  const [state, action, pending] = useActionState<AdjustmentState, FormData>(
    addAdjustmentAction.bind(null, kind, propertyId, productId),
    {},
  );
  return (
    <section aria-label={title} className="grid gap-2">
      <h4 className="text-sm font-semibold">{title}</h4>
      {items.length > 0 && (
        <ul className="grid gap-1">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                {item.content} · <span className="font-medium">{vnd(item.amount)}</span>
              </span>
              <form action={deleteAdjustmentAction.bind(null, kind, propertyId, productId, item.id)}>
                <button className="text-sm text-destructive underline underline-offset-4">Xóa</button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input name="content" required maxLength={500} placeholder="Nội dung" aria-label={`Nội dung ${title}`} className={`${field} min-w-56 flex-1`} />
        <input name="amount" type="number" min="0" step="1" required placeholder="Số tiền (VND)" aria-label={`Số tiền ${title}`} className={`${field} w-44`} />
        <button disabled={pending} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
          Thêm
        </button>
        {state.error && <span className="text-xs text-destructive" role="alert">{state.error}</span>}
      </form>
    </section>
  );
}
