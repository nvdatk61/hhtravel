"use client";

import { useActionState } from "react";
import { Field, FormMessage, ProvinceSelect, SaveButton, inputClass } from "@/components/form";
import { updatePropertyAction } from "../actions";
import type { PropertyFormState } from "../actions";

export function PropertyEditForm({
  property,
  types,
}: {
  property: {
    id: number;
    typeId: number;
    internalName: string;
    publicName: string;
    province: string;
    ward: string | null;
    exactAddress: string | null;
    description: string | null;
  };
  types: { id: number; name: string }[];
}) {
  const action = updatePropertyAction.bind(null, property.id);
  const [state, formAction] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field label="Tên nội bộ">
        <input className={inputClass} name="internalName" required maxLength={150} defaultValue={property.internalName} />
      </Field>
      <Field label="Tên hiển thị công khai">
        <input className={inputClass} name="publicName" required maxLength={150} defaultValue={property.publicName} />
      </Field>
      <Field label="Loại hình">
        <select className={inputClass} name="typeId" required defaultValue={property.typeId}>
          {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
        </select>
      </Field>
      <Field label="Tỉnh / thành phố">
        <ProvinceSelect required defaultValue={property.province} />
      </Field>
      <Field label="Phường / khu vực">
        <input className={inputClass} name="ward" maxLength={100} defaultValue={property.ward ?? ""} />
      </Field>
      <Field label="Địa chỉ chính xác" hint="Chỉ hiển thị trong khu vực quản trị và tra cứu nội bộ.">
        <input className={inputClass} name="exactAddress" maxLength={1000} defaultValue={property.exactAddress ?? ""} />
      </Field>
      <Field label="Mô tả công khai" className="sm:col-span-2">
        <textarea className={`${inputClass} min-h-24 py-2`} name="description" maxLength={5000} defaultValue={property.description ?? ""} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu thông tin cơ sở" /></div>
      </div>
    </form>
  );
}
