"use client";

import { useActionState } from "react";
import { createPropertyAction } from "./actions";
import type { PropertyFormState } from "./actions";

type AccommodationType = { id: number; name: string };

export function PropertyForm({ types }: { types: AccommodationType[] }) {
  const [state, action, pending] = useActionState<PropertyFormState, FormData>(
    createPropertyAction,
    {},
  );

  return (
    <form action={action} className="grid gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Thêm cơ sở lưu trú</h2>
      <label className="grid gap-1 text-sm">
        Tên nội bộ
        <input className="rounded-md border border-input bg-background px-3 py-2" name="internalName" required maxLength={150} />
      </label>
      <label className="grid gap-1 text-sm">
        Tên hiển thị công khai
        <input className="rounded-md border border-input bg-background px-3 py-2" name="publicName" required maxLength={150} />
      </label>
      <label className="grid gap-1 text-sm">
        Loại hình
        <select className="rounded-md border border-input bg-background px-3 py-2" name="typeId" required defaultValue="">
          <option value="" disabled>Chọn loại hình</option>
          {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Tỉnh / thành phố
        <input className="rounded-md border border-input bg-background px-3 py-2" name="province" required maxLength={100} />
      </label>
      <label className="grid gap-1 text-sm">
        Phường / khu vực
        <input className="rounded-md border border-input bg-background px-3 py-2" name="ward" maxLength={100} />
      </label>
      <label className="grid gap-1 text-sm">
        Địa chỉ chính xác <span className="text-muted-foreground">(chỉ nội bộ)</span>
        <input className="rounded-md border border-input bg-background px-3 py-2" name="exactAddress" maxLength={1000} />
      </label>
      <label className="grid gap-1 text-sm">
        Mô tả công khai
        <textarea className="min-h-24 rounded-md border border-input bg-background px-3 py-2" name="description" maxLength={5000} />
      </label>
      {state.error ? <p className="text-sm text-destructive" role="alert">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-foreground" role="status">{state.success}</p> : null}
      <button className="w-fit rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60" disabled={pending}>
        {pending ? "Đang lưu…" : "Tạo cơ sở"}
      </button>
    </form>
  );
}
