"use client";

import { useActionState } from "react";
import { CountInput, Field, FormMessage, SaveButton, inputClass } from "@/components/form";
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
  const [state, formAction] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field label="Mã sản phẩm">
        <input className={inputClass} name="productCode" required maxLength={50} defaultValue={product.productCode} />
      </Field>
      <Field label="Tên nội bộ">
        <input className={inputClass} name="productName" required minLength={2} maxLength={150} defaultValue={product.productName} />
      </Field>
      <Field label="Tên hiển thị công khai" className="sm:col-span-2">
        <input className={inputClass} name="publicName" required minLength={2} maxLength={150} defaultValue={product.publicName} />
      </Field>
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
        <Field label="Số khách tối đa"><CountInput name="maxGuests" max={100} defaultValue={product.maxGuests} /></Field>
        <Field label="Phòng ngủ"><CountInput name="bedrooms" max={100} defaultValue={product.bedrooms} /></Field>
        <Field label="Số giường"><CountInput name="beds" max={200} defaultValue={product.beds} /></Field>
      </div>
      <Field label="Mô tả công khai" className="sm:col-span-2">
        <textarea className={`${inputClass} min-h-24 py-2`} name="description" maxLength={5000} defaultValue={product.description ?? ""} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu thông tin sản phẩm" /></div>
      </div>
    </form>
  );
}
