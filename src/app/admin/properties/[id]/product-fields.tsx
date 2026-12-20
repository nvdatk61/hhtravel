"use client";

import { CountInput, Field, RoomClassInput, inputClass } from "@/components/form";

export type ProductValues = {
  productName?: string;
  publicName?: string;
  view?: string | null;
  description?: string | null;
  maxGuests?: number | null;
  beds?: number | null;
};

/** The descriptive product fields shared by the create and edit forms (prices are separate). */
export function ProductFields({ values = {}, errors = {} }: { values?: ProductValues; errors?: Record<string, string> }) {
  return (
    <>
      <Field label="Hạng phòng" hint="Tên khách hàng nhìn thấy." error={errors.publicName}>
        <RoomClassInput defaultValue={values.publicName} invalid={Boolean(errors.publicName)} />
      </Field>
      <Field label="Mã phòng/ Số phòng" hint="Chỉ dùng nội bộ, khách hàng không nhìn thấy." error={errors.productName}>
        <input
          className={inputClass}
          name="productName"
          required
          maxLength={150}
          placeholder="Ví dụ: 101 hoặc A2"
          defaultValue={values.productName}
          aria-invalid={Boolean(errors.productName) || undefined}
        />
      </Field>
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
        <Field label="Số khách tối đa" error={errors.maxGuests}>
          <CountInput name="maxGuests" max={100} defaultValue={values.maxGuests} invalid={Boolean(errors.maxGuests)} />
        </Field>
        <Field label="Số giường" error={errors.beds}>
          <CountInput name="beds" max={200} defaultValue={values.beds} invalid={Boolean(errors.beds)} />
        </Field>
        <Field label="View" error={errors.view}>
          <input
            className={inputClass}
            name="view"
            maxLength={100}
            placeholder="Ví dụ: Hướng biển"
            defaultValue={values.view ?? ""}
            aria-invalid={Boolean(errors.view) || undefined}
          />
        </Field>
      </div>
      <Field label="Mô tả công khai" className="sm:col-span-2" error={errors.description}>
        <textarea className={`${inputClass} min-h-28 py-2 leading-relaxed`} name="description" maxLength={5000} defaultValue={values.description ?? ""} />
      </Field>
    </>
  );
}
