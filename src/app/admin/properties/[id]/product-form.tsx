"use client";

import { useActionState } from "react";
import { CountInput, Field, FormMessage, MoneyInput, SaveButton, inputClass } from "@/components/form";
import { createProductAction } from "./actions";
import type { PropertyFormState } from "../actions";

export function ProductForm({ propertyId }: { propertyId: number }) {
  const action = createProductAction.bind(null, propertyId);
  const [state, formAction] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <details className="group rounded-2xl border border-border/50 bg-card shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm sản phẩm lưu trú</span>
          <span className="mt-1 block text-sm text-muted-foreground">Khai báo thông tin và giá cho phòng hoặc căn mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <form action={formAction} className="grid gap-4 border-t border-border/40 p-4 sm:grid-cols-2 sm:p-5">
        <Field label="Mã sản phẩm">
          <input className={inputClass} name="productCode" required maxLength={50} />
        </Field>
        <Field label="Tên nội bộ">
          <input className={inputClass} name="productName" required maxLength={150} />
        </Field>
        <Field label="Tên hiển thị công khai" className="sm:col-span-2">
          <input className={inputClass} name="publicName" required maxLength={150} />
        </Field>
        <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
          <Field label="Số khách tối đa"><CountInput name="maxGuests" max={100} /></Field>
          <Field label="Phòng ngủ"><CountInput name="bedrooms" max={100} /></Field>
          <Field label="Số giường"><CountInput name="beds" max={200} /></Field>
        </div>
        <Field label="Giá ngày thường (mỗi đêm)">
          <MoneyInput name="weekdayPrice" required />
        </Field>
        <Field label="Giá cuối tuần (mỗi đêm)">
          <MoneyInput name="weekendPrice" required />
        </Field>
        <Field label="Mô tả công khai" className="sm:col-span-2">
          <textarea className={`${inputClass} min-h-24 py-2`} name="description" maxLength={5000} />
        </Field>
        <div className="grid gap-3 sm:col-span-2">
          <FormMessage error={state.error} success={state.success} />
          <div><SaveButton label="Lưu sản phẩm" /></div>
        </div>
      </form>
    </details>
  );
}
