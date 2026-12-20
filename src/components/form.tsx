"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { PROVINCES } from "@/lib/provinces";
import { ROOM_CLASSES } from "@/lib/rooms";
import { CheckIcon, CloseIcon, HelpIcon, PencilIcon, PlusIcon } from "@/components/icons";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-classes";

export {
  dangerTextButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui-classes";

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} role="alert" className="text-xs font-medium text-destructive">
      {message}
    </span>
  );
}

/**
 * A labelled form row. By default the label wraps the control. With `help`, pass `inputId`
 * and give the control that id plus `aria-describedby={helpId(inputId)}`, so the label can sit
 * next to a "?" button (a button may not live inside a label).
 */
export function Field({
  label,
  hint,
  error,
  help,
  inputId,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  help?: string;
  inputId?: string;
  className?: string;
  children: ReactNode;
}) {
  if (help && inputId) {
    return (
      <div className={`grid content-start gap-1.5 text-sm font-medium ${className}`}>
        <div className="flex items-center gap-1">
          <label htmlFor={inputId}>{label}</label>
          <HelpTip id={helpId(inputId)} label={label} text={help} />
        </div>
        {children}
        {hint ? <span className="text-xs font-normal text-muted-foreground">{hint}</span> : null}
        <FieldError message={error} />
      </div>
    );
  }
  return (
    <label className={`grid content-start gap-1.5 text-sm font-medium ${className}`}>
      <span>{label}</span>
      {children}
      {hint ? <span className="text-xs font-normal text-muted-foreground">{hint}</span> : null}
      <FieldError message={error} />
    </label>
  );
}

export const helpId = (inputId: string) => `${inputId}-help`;

/**
 * "?" explanation that works with a mouse (hover), keyboard (focus) and touch (tap toggles).
 * Its text has a stable id so the related input can reference it with aria-describedby.
 */
export function HelpTip({ id, label, text }: { id: string; label: string; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label={`Giải thích: ${label}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <HelpIcon size={16} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute left-1/2 top-full z-30 mt-1 w-72 max-w-[80vw] -translate-x-1/2 rounded-lg border border-border/60 bg-foreground px-3 py-2 text-xs font-normal leading-relaxed text-background shadow-lg group-hover:block group-focus-within:block ${open ? "block" : "hidden"}`}
      >
        {text}
      </span>
    </span>
  );
}

/** Whole-number VND input: accepts digits only, shows thousand separators, submits raw digits. */
export function MoneyInput({
  name,
  defaultValue,
  required,
  placeholder,
  ariaLabel,
  invalid,
  className = "",
}: {
  name: string;
  defaultValue?: number | null;
  required?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  invalid?: boolean;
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
        aria-invalid={invalid || undefined}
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

/** Whole-number input (guests, beds…): digits only. */
export function CountInput({
  name,
  defaultValue,
  max,
  invalid,
}: {
  name: string;
  defaultValue?: number | null;
  max: number;
  invalid?: boolean;
}) {
  const [value, setValue] = useState(defaultValue == null ? "" : String(defaultValue));
  return (
    <input
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-invalid={invalid || undefined}
      value={value}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, String(max).length);
        setValue(digits !== "" && Number(digits) > max ? String(max) : digits);
      }}
      className={`${inputClass} tabular-nums`}
    />
  );
}

/** "Hạng phòng": free text with suggestions (Standard, Superior, Deluxe…). */
export function RoomClassInput({ defaultValue, invalid }: { defaultValue?: string; invalid?: boolean }) {
  const listId = useId();
  return (
    <>
      <input
        className={inputClass}
        name="publicName"
        required
        minLength={2}
        maxLength={150}
        list={listId}
        placeholder="Chọn hoặc nhập, ví dụ Deluxe"
        defaultValue={defaultValue}
        aria-invalid={invalid || undefined}
        autoComplete="off"
      />
      <datalist id={listId}>
        {ROOM_CLASSES.map((roomClass) => <option key={roomClass} value={roomClass} />)}
      </datalist>
    </>
  );
}

export function ProvinceSelect({
  name = "province",
  defaultValue,
  required,
  allLabel,
  onChange,
  invalid,
}: {
  name?: string;
  defaultValue?: string | null;
  required?: boolean;
  /** When set, adds an empty option with this label (for filters). */
  allLabel?: string;
  onChange?: (province: string) => void;
  invalid?: boolean;
}) {
  const legacy = defaultValue && !(PROVINCES as readonly string[]).includes(defaultValue);
  return (
    <>
      <select
        name={name}
        required={required}
        defaultValue={legacy ? "" : (defaultValue ?? "")}
        onChange={(event) => onChange?.(event.target.value)}
        aria-invalid={invalid || undefined}
        className={inputClass}
      >
        {allLabel ? (
          <option value="">{allLabel}</option>
        ) : (
          <option value="" disabled>
            Chọn tỉnh/ thành phố
          </option>
        )}
        {PROVINCES.map((province) => (
          <option key={province} value={province}>
            {province}
          </option>
        ))}
      </select>
      {legacy ? (
        <span className="text-xs font-normal text-amber-800">
          Giá trị cũ “{defaultValue}” không còn trong danh sách hiện hành. Hãy chọn lại.
        </span>
      ) : null}
    </>
  );
}

const wardCache = new Map<string, string[]>();

/**
 * "Tỉnh/ Thành phố" and "Khu vực" together: picking a province loads its communes
 * (phường, xã, đặc khu after the 2025 merger) from /api/admin/wards.
 */
export function LocationFields({
  defaultProvince,
  defaultWard,
  errors = {},
}: {
  defaultProvince?: string | null;
  defaultWard?: string | null;
  errors?: Record<string, string>;
}) {
  const [province, setProvince] = useState(defaultProvince ?? "");
  const [loaded, setLoaded] = useState<{ province: string; wards?: string[]; failed?: boolean } | null>(null);
  const forProvince = loaded?.province === province ? loaded : null;
  const wards = wardCache.get(province) ?? forProvince?.wards ?? null;
  const loadError = Boolean(forProvince?.failed);

  useEffect(() => {
    if (!province || wardCache.has(province)) return;
    let cancelled = false;
    fetch(`/api/admin/wards?province=${encodeURIComponent(province)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { wards: string[] }) => {
        wardCache.set(province, data.wards);
        if (!cancelled) setLoaded({ province, wards: data.wards });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ province, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [province]);

  const sameProvince = province === (defaultProvince ?? "");
  const keepWard = sameProvince && defaultWard && wards?.includes(defaultWard) ? defaultWard : "";
  const legacyWard = sameProvince && defaultWard && wards && !wards.includes(defaultWard) ? defaultWard : null;
  const loading = Boolean(province) && wards === null && !loadError;

  return (
    <>
      <Field label="Tỉnh/ Thành phố" error={errors.province}>
        <ProvinceSelect required defaultValue={defaultProvince} onChange={setProvince} invalid={Boolean(errors.province)} />
      </Field>
      <Field
        label="Khu vực"
        error={errors.ward ?? (loadError ? "Không tải được danh sách khu vực. Hãy thử lại." : undefined)}
        hint={province ? undefined : "Chọn tỉnh/ thành phố trước."}
      >
        <select
          key={`${province}-${wards ? "ready" : "loading"}`}
          name="ward"
          defaultValue={keepWard}
          disabled={!province || loading || loadError}
          aria-invalid={Boolean(errors.ward) || undefined}
          className={inputClass}
        >
          <option value="">{loading ? "Đang tải khu vực…" : "Không chọn khu vực"}</option>
          {(wards ?? []).map((ward) => (
            <option key={ward} value={ward}>
              {ward}
            </option>
          ))}
        </select>
        {legacyWard ? (
          <span className="text-xs font-normal text-amber-800">
            Giá trị cũ “{legacyWard}” không có trong danh sách mới. Hãy chọn lại, nếu không sẽ để trống khi lưu.
          </span>
        ) : null}
      </Field>
    </>
  );
}

/**
 * Submits a form to a `useActionState` action without React's automatic form reset, so the
 * values a user typed stay in place when the save fails validation.
 */
export function useKeepValuesSubmit(formAction: (data: FormData) => void) {
  const [, startTransition] = useTransition();
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  };
}

export function SaveButton({
  label = "Lưu",
  className = "",
  pending: pendingOverride,
}: {
  label?: string;
  className?: string;
  /** Pass `isPending` from useActionState when the form submits through useKeepValuesSubmit. */
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = pendingOverride ?? status.pending;
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`${primaryButtonClass} ${className}`}>
      {pending ? "Đang lưu…" : label}
    </button>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-sm text-primary">
        <CheckIcon size={16} /> {success}
      </p>
    );
  }
  return null;
}

/**
 * Destructive submit button. Opens a modal dialog first; the dialog's own button submits the
 * surrounding form. Escape or "Huỷ" closes it without doing anything.
 */
export function ConfirmButton({
  children,
  title,
  message,
  confirmLabel = "Xoá",
  className = "",
}: {
  children: ReactNode;
  title: string;
  message: string;
  confirmLabel?: string;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();
  return (
    <>
      <button type="button" className={className} onClick={() => dialogRef.current?.showModal()}>
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border/60 bg-background p-6 text-foreground shadow-xl backdrop:bg-foreground/50"
      >
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        <p id={messageId} className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus className={secondaryButtonClass} onClick={() => dialogRef.current?.close()}>
            Huỷ
          </button>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-destructive px-5 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}

// ---- edit panels that close themselves after a successful save -------------------------

const CloseEditorContext = createContext<(() => void) | null>(null);

/** Call from a form inside an EditDisclosure or EditPanel: closes it when the save succeeded. */
export function useCloseOnSuccess(state: { success?: string }) {
  const close = useContext(CloseEditorContext);
  useEffect(() => {
    if (state.success) close?.();
  }, [state, close]);
}

/** Collapsible "Chỉnh sửa …" block (a native <details>) that closes after a successful save. */
export function EditDisclosure({
  label,
  description,
  children,
  className = "",
}: {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className={`group/edit rounded-lg border border-border/60 bg-background ${className}`}
    >
      <summary className="flex min-h-11 list-none items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block">{label}</span>
          {description ? <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{description}</span> : null}
        </span>
        <PlusIcon size={18} className="shrink-0 text-muted-foreground transition-transform group-open/edit:rotate-45" />
      </summary>
      <div className="border-t border-border/50 p-4">
        <CloseEditorContext.Provider value={() => setOpen(false)}>{open ? children : null}</CloseEditorContext.Provider>
      </div>
    </details>
  );
}

/**
 * A summary block with a pencil button in its top-right corner. The pencil opens the edit
 * form below the summary; it closes on "Đóng" or after a successful save.
 */
export function EditPanel({
  editLabel,
  children,
  form,
  className = "",
}: {
  editLabel: string;
  children: ReactNode;
  form: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className={className}>
      <div className="relative">
        {children}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Đóng chỉnh sửa" : editLabel}
          title={open ? "Đóng chỉnh sửa" : editLabel}
          className="absolute right-0 top-0 grid size-11 place-items-center rounded-full border border-border/70 bg-background text-foreground transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? <CloseIcon size={18} /> : <PencilIcon size={18} />}
        </button>
      </div>
      <div id={panelId} hidden={!open} className="mt-5 border-t border-border/50 pt-5">
        <CloseEditorContext.Provider value={() => setOpen(false)}>{open ? form : null}</CloseEditorContext.Provider>
      </div>
    </div>
  );
}
