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
    <details className="mt-2">
      <summary className="cursor-pointer text-xs underline">Sửa giá</summary>
      <form action={formAction} className="mt-2 grid min-w-52 gap-2 rounded-md border border-border bg-background p-3">
        <label className="grid gap-1 text-xs">Ngày thường (VND)
          <input className="rounded border border-input bg-background px-2 py-1" type="number" name="weekdayPrice" min="0" step="1" required defaultValue={weekdayPrice ?? ""} />
        </label>
        <label className="grid gap-1 text-xs">Cuối tuần (VND)
          <input className="rounded border border-input bg-background px-2 py-1" type="number" name="weekendPrice" min="0" step="1" required defaultValue={weekendPrice ?? ""} />
        </label>
        {state.error ? <p className="text-destructive" role="alert">{state.error}</p> : null}
        {state.success ? <p role="status">{state.success}</p> : null}
        <button className="w-fit rounded bg-primary px-3 py-1 text-primary-foreground disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Đang lưu…" : "Lưu giá"}
        </button>
      </form>
    </details>
  );
}
