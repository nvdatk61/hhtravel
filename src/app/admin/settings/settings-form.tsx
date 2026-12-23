"use client";

import { useActionState } from "react";
import { Field, FormMessage, HelpTip, SaveButton, inputClass } from "@/components/form";
import type { PublicContact } from "@/lib/contact";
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

export function SettingsForm({ weekendDays, ...contact }: { weekendDays: number[] } & PublicContact) {
  const [state, action] = useActionState<SettingsState, FormData>(updateSettingsAction, {});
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
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 flex items-center gap-1 text-sm font-medium">
          Kênh liên hệ hiển thị công khai
          <HelpTip label="Kênh liên hệ" text="Khách hàng thấy các kênh này trên trang chủ và trang chỗ nghỉ. Để trống kênh nào thì kênh đó không hiện." />
        </legend>
        <Field label="Hotline"><input name="hotline" defaultValue={contact.hotline} maxLength={30} inputMode="tel" className={inputClass} /></Field>
        <Field label="Zalo (số điện thoại)"><input name="zalo" defaultValue={contact.zalo} maxLength={20} inputMode="tel" className={inputClass} /></Field>
        <Field label="Email"><input name="email" type="email" defaultValue={contact.email} maxLength={150} className={inputClass} /></Field>
        <Field label="Liên kết Facebook"><input name="facebookUrl" defaultValue={contact.facebookUrl} maxLength={300} placeholder="https://" className={inputClass} /></Field>
        <Field label="Địa chỉ văn phòng" className="sm:col-span-2"><input name="address" defaultValue={contact.address} maxLength={300} className={inputClass} /></Field>
        <Field label="Giờ làm việc" className="sm:col-span-2"><input name="hours" defaultValue={contact.hours} maxLength={100} placeholder="Ví dụ: 8:00 – 21:00 hằng ngày" className={inputClass} /></Field>
      </fieldset>
      <FormMessage error={state.error} success={state.success} />
      <div><SaveButton label="Lưu cài đặt" /></div>
    </form>
  );
}
