"use client";

import { useActionState } from "react";
import { Field, FormMessage, ProvinceSelect, SaveButton, inputClass } from "@/components/form";
import { createPropertyAction } from "./actions";
import type { PropertyFormState } from "./actions";

type AccommodationType = { id: number; name: string };

export function PropertyForm({ types }: { types: AccommodationType[] }) {
  const [state, action] = useActionState<PropertyFormState, FormData>(createPropertyAction, {});

  return (
    <details className="group rounded-2xl border border-border/50 bg-card shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm cơ sở lưu trú</span>
          <span className="mt-1 block text-sm text-muted-foreground">Mở biểu mẫu để tạo hồ sơ mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <form action={action} className="grid gap-4 border-t border-border/40 p-4 sm:grid-cols-2 sm:p-5">
        <Field label="Tên nội bộ">
          <input className={inputClass} name="internalName" required maxLength={150} />
        </Field>
        <Field label="Tên hiển thị công khai">
          <input className={inputClass} name="publicName" required maxLength={150} />
        </Field>
        <Field label="Loại hình">
          <select className={inputClass} name="typeId" required defaultValue="">
            <option value="" disabled>Chọn loại hình</option>
            {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
          </select>
        </Field>
        <Field label="Tỉnh / thành phố">
          <ProvinceSelect required />
        </Field>
        <Field label="Phường / khu vực">
          <input className={inputClass} name="ward" maxLength={100} />
        </Field>
        <Field label="Địa chỉ chính xác" hint="Chỉ hiển thị trong khu vực quản trị và tra cứu nội bộ.">
          <input className={inputClass} name="exactAddress" maxLength={1000} />
        </Field>
        <Field label="Mô tả công khai" className="sm:col-span-2">
          <textarea className={`${inputClass} min-h-24 py-2`} name="description" maxLength={5000} />
        </Field>
        <div className="grid gap-3 sm:col-span-2">
          <FormMessage error={state.error} success={state.success} />
          <div><SaveButton label="Lưu cơ sở" /></div>
        </div>
      </form>
    </details>
  );
}
