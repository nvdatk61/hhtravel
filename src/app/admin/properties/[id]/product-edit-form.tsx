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
    <form action={formAction} className="grid gap-4 rounded-xl border border-border/50 bg-background p-4 sm:grid-cols-2 sm:p-5">
      <h3 className="text-base font-semibold sm:col-span-2">Chỉnh sửa thông tin sản phẩm</h3>
      <label className="grid gap-1.5 text-sm font-medium">
        Mã sản phẩm
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="productCode" required maxLength={50} defaultValue={product.productCode} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Tên nội bộ
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="productName" required minLength={2} maxLength={150} defaultValue={product.productName} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
        Tên hiển thị công khai
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="publicName" required minLength={2} maxLength={150} defaultValue={product.publicName} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Số khách tối đa
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="maxGuests" type="number" min="1" max="100" defaultValue={product.maxGuests ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Phòng ngủ
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="bedrooms" type="number" min="0" max="100" defaultValue={product.bedrooms ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Số giường
        <input className="min-h-11 rounded-lg border border-input/60 bg-card px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="beds" type="number" min="0" max="200" defaultValue={product.beds ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
        Mô tả công khai
        <textarea className="min-h-24 rounded-lg border border-input/60 bg-card px-3 py-2 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="description" maxLength={5000} defaultValue={product.description ?? ""} />
      </label>
      {state.error ? <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-foreground sm:col-span-2" role="status">{state.success}</p> : null}
      <div className="sm:col-span-2">
        <button className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Đang lưu…" : "Lưu thông tin sản phẩm"}
        </button>
      </div>
    </form>
  );
}
