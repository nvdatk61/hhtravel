"use client";

import { useActionState } from "react";
import { updateSettingsAction, type SettingsState } from "./actions";

const days = [
  { value: 1, label: "Thứ hai" },
  { value: 2, label: "Thứ ba" },
  { value: 3, label: "Thứ tư" },
  { value: 4, label: "Thứ năm" },
  { value: 5, label: "Thứ sáu" },
  { value: 6, label: "Thứ bảy" },
  { value: 0, label: "Chủ nhật" },
];
const field =
  "min-h-11 rounded-lg border border-input/60 bg-background px-3 font-normal outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30";

export function SettingsForm({
  weekendDays,
  hotline,
  facebookUrl,
}: {
  weekendDays: number[];
  hotline: string;
  facebookUrl: string;
}) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateSettingsAction, {});
  return (
    <form action={action} className="grid gap-5 rounded-xl border border-border/50 bg-card p-4 sm:p-6">
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">Đêm tính giá cuối tuần</legend>
        <p className="text-xs text-muted-foreground">
          Đêm được tính theo ngày nhận phòng. Mặc định: thứ sáu và thứ bảy.
        </p>
        <div className="flex flex-wrap gap-3">
          {days.map((d) => (
            <label key={d.value} className="flex min-h-10 items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="weekendDays"
                value={d.value}
                defaultChecked={weekendDays.includes(d.value)}
              />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1.5 text-sm font-medium">
        Hotline
        <input name="hotline" defaultValue={hotline} maxLength={30} className={`${field} sm:max-w-xs`} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Liên kết Facebook
        <input name="facebookUrl" defaultValue={facebookUrl} maxLength={300} placeholder="https://" className={`${field} sm:max-w-lg`} />
      </label>
      {state.error && <p className="text-sm text-destructive" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm" role="status">{state.success}</p>}
      <div>
        <button disabled={pending} className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
          {pending ? "Đang lưu…" : "Lưu cài đặt"}
        </button>
      </div>
    </form>
  );
}
