"use client";

import { useActionState } from "react";
import { useCloseOnSuccess } from "@/components/form";
import { primaryButtonClass } from "@/components/ui-classes";
import { createHolidayAction, updateHolidayAction, type FormState } from "./actions";

const field =
  "min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

function Fields({ defaults }: { defaults?: { name: string; startDate: string; endDate: string } }) {
  return (
    <>
      <label className="grid gap-1.5 text-sm font-medium">
        Tên kỳ nghỉ
        <input name="name" required maxLength={100} defaultValue={defaults?.name} className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Từ ngày
        <input name="startDate" type="date" required defaultValue={defaults?.startDate} className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Đến ngày (gồm cả ngày này)
        <input name="endDate" type="date" required defaultValue={defaults?.endDate} className={field} />
      </label>
    </>
  );
}

export function HolidayCreateForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createHolidayAction, {});
  return (
    <form action={action} className="grid gap-3 rounded-xl border border-border/50 bg-card p-4 sm:grid-cols-3 sm:p-5">
      <Fields />
      {state.error && <p className="text-sm text-destructive sm:col-span-3" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm sm:col-span-3" role="status">{state.success}</p>}
      <div className="sm:col-span-3">
        <button disabled={pending} className={primaryButtonClass}>{pending ? "Đang lưu…" : "Lưu kỳ nghỉ"}</button>
      </div>
    </form>
  );
}

export function HolidayEditForm({
  id,
  defaults,
}: {
  id: number;
  defaults: { name: string; startDate: string; endDate: string };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    updateHolidayAction.bind(null, id),
    {},
  );
  // Closes the pencil editor after a successful save.
  useCloseOnSuccess(state);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-3">
      <Fields defaults={defaults} />
      {state.error && <p className="text-sm text-destructive sm:col-span-3" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm sm:col-span-3" role="status">{state.success}</p>}
      <div className="sm:col-span-3">
        <button disabled={pending} className={primaryButtonClass}>{pending ? "Đang lưu…" : "Lưu thay đổi"}</button>
      </div>
    </form>
  );
}
