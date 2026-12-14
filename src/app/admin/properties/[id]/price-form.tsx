"use client";

import { useActionState } from "react";
import { Field, FormMessage, MoneyInput, SaveButton } from "@/components/form";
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
  const [state, formAction] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field label="Giá ngày thường (mỗi đêm)">
        <MoneyInput name="weekdayPrice" required defaultValue={weekdayPrice} />
      </Field>
      <Field label="Giá cuối tuần (mỗi đêm)">
        <MoneyInput name="weekendPrice" required defaultValue={weekendPrice} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu giá" /></div>
      </div>
    </form>
  );
}
