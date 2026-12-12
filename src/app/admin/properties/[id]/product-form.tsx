"use client";

import { useActionState } from "react";
import { createProductAction } from "./actions";
import type { PropertyFormState } from "../actions";

export function ProductForm({ propertyId }: { propertyId: number }) {
  const action = createProductAction.bind(null, propertyId);
  const [state, formAction, pending] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <details className="group rounded-xl border border-border/50 bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm sản phẩm lưu trú</span>
          <span className="mt-1 block text-sm text-muted-foreground">Khai báo thông tin và giá cho sản phẩm mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <form action={formAction} className="grid gap-4 border-t border-border/40 p-4 sm:grid-cols-2 sm:p-5">
        <label className="grid gap-1.5 text-sm font-medium">Mã sản phẩm
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="productCode" required maxLength={50} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Tên nội bộ
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="productName" required maxLength={150} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Tên hiển thị công khai
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="publicName" required maxLength={150} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Số khách tối đa
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="maxGuests" type="number" min="1" max="100" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Phòng ngủ
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="bedrooms" type="number" min="0" max="100" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Số giường
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="beds" type="number" min="0" max="200" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Giá ngày thường (VND)
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="weekdayPrice" type="number" min="0" step="1" required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Giá cuối tuần (VND)
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="weekendPrice" type="number" min="0" step="1" required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Mô tả công khai
          <textarea className="min-h-24 rounded-lg border border-input/60 bg-background px-3 py-2 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="description" maxLength={5000} />
        </label>
        {state.error ? <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p> : null}
        {state.success ? <p className="text-sm text-foreground sm:col-span-2" role="status">{state.success}</p> : null}
        <div className="sm:col-span-2">
          <button className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60" disabled={pending} type="submit">
            {pending ? "Đang lưu…" : "Tạo sản phẩm"}
          </button>
        </div>
      </form>
    </details>
  );
}
