"use client";

import { useActionState } from "react";
import { Field, FormMessage, MoneyInput, SaveButton, useKeepValuesSubmit } from "@/components/form";
import { PlusIcon } from "@/components/icons";
import { createProductAction } from "./actions";
import type { PropertyFormState } from "../actions";
import { ProductFields } from "./product-fields";

export function ProductForm({ propertyId }: { propertyId: number }) {
  const action = createProductAction.bind(null, propertyId);
  const [state, formAction, isPending] = useActionState<PropertyFormState, FormData>(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);
  const errors = state.fieldErrors ?? {};
  // A fresh form (new key) after each successful create clears every input, controlled ones included.
  const formKey = state.savedAt ?? 0;

  return (
    <details className="group overflow-hidden rounded-2xl border-2 border-primary bg-card shadow-md">
      <summary className="flex list-none items-center justify-between gap-4 bg-primary p-4 text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-lg font-semibold">Thêm sản phẩm lưu trú</span>
          <span className="mt-1 block text-sm text-primary-foreground/85">Khai báo thông tin và giá cho phòng hoặc căn mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-foreground text-primary transition-transform group-open:rotate-45">
          <PlusIcon size={18} />
        </span>
      </summary>
      <form key={formKey} onSubmit={onSubmit} className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <ProductFields errors={errors} />
        <Field label="Giá ngày thường (mỗi đêm)" error={errors.weekdayPrice}>
          <MoneyInput name="weekdayPrice" required invalid={Boolean(errors.weekdayPrice)} />
        </Field>
        <Field label="Giá cuối tuần (mỗi đêm)" error={errors.weekendPrice}>
          <MoneyInput name="weekendPrice" required invalid={Boolean(errors.weekendPrice)} />
        </Field>
        <div className="grid gap-3 sm:col-span-2">
          <FormMessage error={state.error} success={state.success} />
          <div><SaveButton label="Lưu sản phẩm" pending={isPending} /></div>
        </div>
      </form>
    </details>
  );
}
