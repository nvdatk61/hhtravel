"use client";

import { useActionState } from "react";
import { updateProductPricesAction } from "./actions";
import type { PropertyFormState } from "../actions";

export function PriceForm({
  propertyId,
  productId,
  weekdayPrice,
  weekendPrice,
}: {
  propertyId: number;
  productId: number;
  weekdayPrice: number | null;
  weekendPrice: number | null;
}) {
  const action = updateProductPricesAction.bind(null, propertyId, productId);
  const [state, formAction, pending] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="mt-3 grid w-full gap-3 rounded-lg border border-border/50 bg-card p-4 sm:max-w-md sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-medium">Giá ngày thường (VND)
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" type="number" name="weekdayPrice" min="0" step="1" required defaultValue={weekdayPrice ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Giá cuối tuần (VND)
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" type="number" name="weekendPrice" min="0" step="1" required defaultValue={weekendPrice ?? ""} />
      </label>
      {state.error ? <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-foreground sm:col-span-2" role="status">{state.success}</p> : null}
      <div className="sm:col-span-2">
        <button className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Đang lưu…" : "Lưu giá"}
        </button>
      </div>
    </form>
  );
}
