"use client";

import { useId } from "react";
import { Field, LocationFields, helpId, inputClass } from "@/components/form";

export type PropertyValues = {
  typeId?: number;
  publicName?: string;
  searchKeywords?: string | null;
  province?: string | null;
  ward?: string | null;
  exactAddress?: string | null;
  description?: string | null;
};

export const SEARCH_KEYWORDS_HELP =
  "Các tên gọi khác để khách tìm ra cơ sở này, cách nhau bằng dấu phẩy. Ví dụ: Sài Gòn, Hồ Chí Minh, HCM. Tìm kiếm không phân biệt dấu và chữ hoa. Khách hàng không nhìn thấy các từ khoá này.";

/** The fields shared by the create and edit property forms. */
export function PropertyFields({
  values = {},
  types,
  errors = {},
}: {
  values?: PropertyValues;
  types: { id: number; name: string }[];
  errors?: Record<string, string>;
}) {
  const keywordsId = useId();
  return (
    <>
      <Field label="Tên cơ sở lưu trú" hint="Tên khách hàng nhìn thấy." error={errors.publicName}>
        <input
          className={inputClass}
          name="publicName"
          required
          minLength={2}
          maxLength={150}
          defaultValue={values.publicName}
          aria-invalid={Boolean(errors.publicName) || undefined}
        />
      </Field>
      <Field label="Loại hình" error={errors.typeId}>
        <select
          className={inputClass}
          name="typeId"
          required
          defaultValue={values.typeId ?? ""}
          aria-invalid={Boolean(errors.typeId) || undefined}
        >
          <option value="" disabled>Chọn loại hình</option>
          {types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
        </select>
      </Field>
      <Field
        label="Từ khoá tìm kiếm"
        help={SEARCH_KEYWORDS_HELP}
        inputId={keywordsId}
        error={errors.searchKeywords}
        className="sm:col-span-2"
      >
        <input
          id={keywordsId}
          className={inputClass}
          name="searchKeywords"
          maxLength={1000}
          placeholder="Ví dụ: Sài Gòn, Hồ Chí Minh, HCM"
          defaultValue={values.searchKeywords ?? ""}
          aria-describedby={helpId(keywordsId)}
          aria-invalid={Boolean(errors.searchKeywords) || undefined}
          autoComplete="off"
        />
      </Field>
      <LocationFields defaultProvince={values.province} defaultWard={values.ward} errors={errors} />
      <Field
        label="Địa chỉ chính xác"
        hint="Chỉ hiển thị trong khu vực quản trị và tra cứu nội bộ."
        error={errors.exactAddress}
        className="sm:col-span-2"
      >
        <input className={inputClass} name="exactAddress" maxLength={1000} defaultValue={values.exactAddress ?? ""} />
      </Field>
      <Field label="Mô tả công khai" className="sm:col-span-2" error={errors.description}>
        <textarea className={`${inputClass} min-h-28 py-2 leading-relaxed`} name="description" maxLength={5000} defaultValue={values.description ?? ""} />
      </Field>
    </>
  );
}
