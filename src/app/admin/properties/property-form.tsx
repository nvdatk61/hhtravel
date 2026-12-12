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
    <details className="group rounded-xl border border-border/50 bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm cơ sở lưu trú</span>
          <span className="mt-1 block text-sm text-muted-foreground">Mở biểu mẫu để tạo hồ sơ mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <form action={action} className="grid gap-4 border-t border-border/40 p-4 sm:grid-cols-2 sm:p-5">
        <label className="grid gap-1.5 text-sm font-medium">
          Tên nội bộ
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="internalName" required maxLength={150} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Tên hiển thị công khai
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="publicName" required maxLength={150} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Loại hình
          <select className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="typeId" required defaultValue="">
            <option value="" disabled>Chọn loại hình</option>
            {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Tỉnh / thành phố
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="province" required maxLength={100} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Phường / khu vực
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="ward" maxLength={100} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Địa chỉ chính xác <span className="font-normal text-muted-foreground">(chỉ hiển thị trong khu vực quản trị)</span>
          <input className="min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="exactAddress" maxLength={1000} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Mô tả công khai
          <textarea className="min-h-24 rounded-lg border border-input/60 bg-background px-3 py-2 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" name="description" maxLength={5000} />
        </label>
        {state.error ? <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p> : null}
        {state.success ? <p className="text-sm text-foreground sm:col-span-2" role="status">{state.success}</p> : null}
        <div className="sm:col-span-2">
          <button className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60" disabled={pending} type="submit">
            {pending ? "Đang lưu…" : "Tạo cơ sở"}
          </button>
        </div>
      </form>
    </details>
  );
}
