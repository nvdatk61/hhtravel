"use client";

import { useActionState } from "react";
import { updateProductDetailsAction } from "./actions";
import type { PropertyFormState } from "../actions";

type EditableProduct = {
  id: number;
  productCode: string;
  productName: string;
  publicName: string;
  description: string | null;
  maxGuests: number | null;
  bedrooms: number | null;
  beds: number | null;
};

export function ProductEditForm({
  propertyId,
  product,
}: {
  propertyId: number;
  product: EditableProduct;
}) {
  const action = updateProductDetailsAction.bind(null, propertyId, product.id);
  const [state, formAction, pending] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-border bg-card p-5">
      <h3 className="text-base font-semibold">Chỉnh sửa thông tin sản phẩm</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Mã sản phẩm
          <input className="rounded-md border border-input bg-background px-3 py-2" name="productCode" required maxLength={50} defaultValue={product.productCode} />
        </label>
        <label className="grid gap-1 text-sm">
          Tên nội bộ
          <input className="rounded-md border border-input bg-background px-3 py-2" name="productName" required minLength={2} maxLength={150} defaultValue={product.productName} />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Tên hiển thị công khai
          <input className="rounded-md border border-input bg-background px-3 py-2" name="publicName" required minLength={2} maxLength={150} defaultValue={product.publicName} />
        </label>
        <label className="grid gap-1 text-sm">
          Số khách tối đa
          <input className="rounded-md border border-input bg-background px-3 py-2" name="maxGuests" type="number" min="1" max="100" defaultValue={product.maxGuests ?? ""} />
        </label>
        <label className="grid gap-1 text-sm">
          Phòng ngủ
          <input className="rounded-md border border-input bg-background px-3 py-2" name="bedrooms" type="number" min="0" max="100" defaultValue={product.bedrooms ?? ""} />
        </label>
        <label className="grid gap-1 text-sm">
          Số giường
          <input className="rounded-md border border-input bg-background px-3 py-2" name="beds" type="number" min="0" max="200" defaultValue={product.beds ?? ""} />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Mô tả công khai
        <textarea className="min-h-24 rounded-md border border-input bg-background px-3 py-2" name="description" maxLength={5000} defaultValue={product.description ?? ""} />
      </label>
      {state.error ? <p className="text-sm text-destructive" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-foreground" role="status">{state.success}</p> : null}
      <button className="w-fit rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Đang lưu…" : "Lưu thông tin sản phẩm"}
      </button>
    </form>
  );
}
