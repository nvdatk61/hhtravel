"use client";

import { useActionState } from "react";
import { createProductAction } from "./actions";
import type { PropertyFormState } from "../actions";

export function ProductForm({ propertyId }: { propertyId: number }) {
  const action = createProductAction.bind(null, propertyId);
  const [state, formAction, pending] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Thêm sản phẩm lưu trú</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Mã sản phẩm
          <input className="rounded-md border border-input bg-background px-3 py-2" name="productCode" required maxLength={50} />
        </label>
        <label className="grid gap-1 text-sm">Tên nội bộ
          <input className="rounded-md border border-input bg-background px-3 py-2" name="productName" required maxLength={150} />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">Tên hiển thị công khai
          <input className="rounded-md border border-input bg-background px-3 py-2" name="publicName" required maxLength={150} />
        </label>
        <label className="grid gap-1 text-sm">Số khách tối đa
          <input className="rounded-md border border-input bg-background px-3 py-2" name="maxGuests" type="number" min="1" max="100" />
        </label>
        <label className="grid gap-1 text-sm">Phòng ngủ
          <input className="rounded-md border border-input bg-background px-3 py-2" name="bedrooms" type="number" min="0" max="100" />
        </label>
        <label className="grid gap-1 text-sm">Số giường
          <input className="rounded-md border border-input bg-background px-3 py-2" name="beds" type="number" min="0" max="200" />
        </label>
        <label className="grid gap-1 text-sm">Giá ngày thường (VND)
          <input className="rounded-md border border-input bg-background px-3 py-2" name="weekdayPrice" type="number" min="0" step="1" required />
        </label>
        <label className="grid gap-1 text-sm">Giá cuối tuần (VND)
          <input className="rounded-md border border-input bg-background px-3 py-2" name="weekendPrice" type="number" min="0" step="1" required />
        </label>
      </div>
      <label className="grid gap-1 text-sm">Mô tả công khai
        <textarea className="min-h-24 rounded-md border border-input bg-background px-3 py-2" name="description" maxLength={5000} />
      </label>
      {state.error ? <p className="text-sm text-destructive" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-foreground" role="status">{state.success}</p> : null}
      <button className="w-fit rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60" disabled={pending}>
        {pending ? "Đang lưu…" : "Tạo sản phẩm"}
      </button>
    </form>
  );
}
