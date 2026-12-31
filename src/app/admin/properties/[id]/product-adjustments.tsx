"use client";

import { useActionState } from "react";
import { ConfirmButton, FormMessage, MoneyInput, dangerTextButtonClass, inputClass, primaryButtonClass } from "@/components/form";
import {
  addAdjustmentAction,
  addExtraAction,
  deleteAdjustmentAction,
  deleteExtraAction,
  setHolidayPriceAction,
  type AdjustmentState,
} from "./adjustment-actions";

type Adjustment = { id: number; content: string; amount: number };
type Extra = { id: number; label: string; content: string };
type Holiday = { id: number; name: string; startDate: string; endDate: string };

const field = inputClass;
const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)} ₫`;

export function ProductAdjustments({
  propertyId,
  productId,
  holidays,
  holidayPrices,
  surcharges,
  extras,
}: {
  propertyId: number;
  productId: number;
  holidays: Holiday[];
  holidayPrices: Record<number, number>;
  surcharges: Adjustment[];
  extras: Extra[];
}) {
  return (
    <div className="grid gap-6">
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
      <ExtraList items={extras} propertyId={propertyId} productId={productId} />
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
          {holiday.name}{" "}
          <span className="text-muted-foreground">({holiday.startDate} – {holiday.endDate})</span>
        </span>
        <div className="w-48"><MoneyInput name="price" defaultValue={price ?? null} placeholder="Dùng giá thường" ariaLabel={`Giá ${holiday.name}`} /></div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Đang lưu…" : "Lưu"}
        </button>
        <FormMessage error={state.error} success={state.success} />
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
                <ConfirmButton
                  title={`Xoá ${title.toLowerCase()} này?`}
                  message={`“${item.content}” sẽ bị xoá khỏi sản phẩm. Không thể hoàn tác.`}
                  className={dangerTextButtonClass}
                >
                  Xoá
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form key={state.savedAt ?? 0} action={action} className="flex flex-wrap items-center gap-2">
        <input name="content" required maxLength={500} placeholder="Nội dung" aria-label={`Nội dung ${title}`} className={`${field} min-w-56 flex-1`} />
        <div className="w-48"><MoneyInput name="amount" required placeholder="Số tiền" ariaLabel={`Số tiền ${title}`} /></div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Đang lưu…" : "Lưu"}
        </button>
        <FormMessage error={state.error} success={state.success} />
      </form>
    </section>
  );
}

/** "Mục khác": free label + text rows ("Phát sinh thêm người"), no amount. Visible to Admin and Employee. */
function ExtraList({ items, propertyId, productId }: { items: Extra[]; propertyId: number; productId: number }) {
  const [state, action, pending] = useActionState<AdjustmentState, FormData>(
    addExtraAction.bind(null, propertyId, productId),
    {},
  );
  return (
    <section aria-label="Mục khác" className="grid gap-2">
      <h4 className="text-sm font-semibold">Mục khác</h4>
      {items.length > 0 && (
        <ul className="grid gap-1">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">{item.label}:</span> {item.content}
              </span>
              <form action={deleteExtraAction.bind(null, propertyId, productId, item.id)}>
                <ConfirmButton
                  title={`Xoá mục “${item.label}”?`}
                  message="Mục này sẽ bị xoá khỏi sản phẩm. Không thể hoàn tác."
                  className={dangerTextButtonClass}
                >
                  Xoá
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form key={state.savedAt ?? 0} action={action} className="flex flex-wrap items-center gap-2">
        <input name="label" required maxLength={100} placeholder="Tên mục" aria-label="Tên mục khác" className={`${inputClass} w-48`} />
        <input name="content" required maxLength={1000} placeholder="Nội dung" aria-label="Nội dung mục khác" className={`${inputClass} min-w-56 flex-1`} />
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Đang lưu…" : "Lưu"}
        </button>
        <FormMessage error={state.error} success={state.success} />
      </form>
    </section>
  );
}
