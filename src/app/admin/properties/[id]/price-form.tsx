"use client";

import { useActionState } from "react";
import { Field, FormMessage, MoneyInput, SaveButton, useCloseOnSuccess, useKeepValuesSubmit } from "@/components/form";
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
  const [state, formAction, isPending] = useActionState<PropertyFormState, FormData>(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);
  const errors = state.fieldErrors ?? {};
  // The block closes after a successful save; the new prices show in the tiles above it.
  useCloseOnSuccess(state);

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Giá ngày thường (mỗi đêm)" error={errors.weekdayPrice}>
        <MoneyInput name="weekdayPrice" required defaultValue={weekdayPrice} invalid={Boolean(errors.weekdayPrice)} />
      </Field>
      <Field label="Giá cuối tuần (mỗi đêm)" error={errors.weekendPrice}>
        <MoneyInput name="weekendPrice" required defaultValue={weekendPrice} invalid={Boolean(errors.weekendPrice)} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu giá" pending={isPending} /></div>
      </div>
    </form>
  );
}
