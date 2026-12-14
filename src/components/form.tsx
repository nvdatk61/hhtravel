"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { PROVINCES } from "@/lib/provinces";

export const inputClass =
  "min-h-11 w-full rounded-lg border border-input/60 bg-background px-3 text-sm font-normal outline-none transition placeholder:text-muted-foreground/70 focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:opacity-60";

export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid content-start gap-1.5 text-sm font-medium ${className}`}>
      <span>{label}</span>
      {children}
      {hint ? <span className="text-xs font-normal text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

/** Whole-number VND input: accepts digits only, shows thousand separators, submits raw digits. */
export function MoneyInput({
  name,
  defaultValue,
  required,
  placeholder,
  ariaLabel,
  className = "",
}: {
  name: string;
  defaultValue?: number | null;
  required?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [digits, setDigits] = useState(defaultValue == null ? "" : String(defaultValue));
  const formatted = digits ? new Intl.NumberFormat("vi-VN").format(Number(digits)) : "";
  return (
    <span className="relative block">
      <input type="hidden" name={name} value={digits} />
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={ariaLabel}
        required={required}
        placeholder={placeholder ?? "0"}
        value={formatted}
        onChange={(event) => setDigits(event.target.value.replace(/\D/g, "").slice(0, 13))}
        className={`${inputClass} pr-9 tabular-nums ${className}`}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-muted-foreground">
        ₫
      </span>
    </span>
  );
}

/** Whole-number input (guests, bedrooms...): digits only. */
export function CountInput({
  name,
  defaultValue,
  max,
}: {
  name: string;
  defaultValue?: number | null;
  max: number;
}) {
  const [value, setValue] = useState(defaultValue == null ? "" : String(defaultValue));
  return (
    <input
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, String(max).length);
        setValue(digits !== "" && Number(digits) > max ? String(max) : digits);
      }}
      className={`${inputClass} tabular-nums`}
    />
  );
}

export function ProvinceSelect({
  name = "province",
  defaultValue,
  required,
  allLabel,
}: {
  name?: string;
  defaultValue?: string | null;
  required?: boolean;
  /** When set, adds an empty option with this label (for filters). */
  allLabel?: string;
}) {
  const legacy = defaultValue && !(PROVINCES as readonly string[]).includes(defaultValue);
  return (
    <>
      <select name={name} required={required} defaultValue={legacy ? "" : (defaultValue ?? "")} className={inputClass}>
        {allLabel ? (
          <option value="">{allLabel}</option>
        ) : (
          <option value="" disabled>
            Chọn tỉnh / thành phố
          </option>
        )}
        {PROVINCES.map((province) => (
          <option key={province} value={province}>
            {province}
          </option>
        ))}
      </select>
      {legacy ? (
        <span className="text-xs font-normal text-amber-700">
          Giá trị cũ “{defaultValue}” không còn trong danh sách hiện hành. Hãy chọn lại.
        </span>
      ) : null}
    </>
  );
}

export function SaveButton({ label = "Lưu", className = "" }: { label?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60 ${className}`}
    >
      {pending ? "Đang lưu…" : label}
    </button>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-sm text-primary">
        ✓ {success}
      </p>
    );
  }
  return null;
}

/** Submit button that asks for confirmation first (destructive actions). */
export function ConfirmButton({
  children,
  message,
  className = "",
}: {
  children: ReactNode;
  message: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
