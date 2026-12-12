"use client";

import { useActionState } from "react";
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
  const [state, formAction, pending] = useActionState<PropertyFormState, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-medium">Tên nội bộ
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="internalName" required maxLength={150} defaultValue={property.internalName} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Tên hiển thị công khai
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="publicName" required maxLength={150} defaultValue={property.publicName} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Loại hình
        <select className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="typeId" required defaultValue={property.typeId}>
          {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Tỉnh / thành phố
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="province" required maxLength={100} defaultValue={property.province} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Phường / khu vực
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="ward" maxLength={100} defaultValue={property.ward ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Địa chỉ chính xác <span className="font-normal text-muted-foreground">(chỉ hiển thị trong khu vực quản trị)</span>
        <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="exactAddress" maxLength={1000} defaultValue={property.exactAddress ?? ""} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Mô tả công khai
        <textarea className="min-h-24 rounded-lg border border-input/60 bg-background px-3 py-2 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="description" maxLength={5000} defaultValue={property.description ?? ""} />
      </label>
      {state.error ? <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm" role="status">{state.success}</p> : null}
      <div className="sm:col-span-2">
        <button className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}
