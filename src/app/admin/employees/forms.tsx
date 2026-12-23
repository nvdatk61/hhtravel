"use client";

import { useActionState } from "react";
import { HelpTip } from "@/components/form";
import {
  createEmployeeAction,
  resetPasswordAction,
  type ActionState,
} from "./actions";

const initial: ActionState = {};
const fieldClass = "min-h-11 rounded-lg border border-input/60 bg-background px-3 outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

export function CreateEmployeeForm() {
  const [state, action, pending] = useActionState(createEmployeeAction, initial);
  return (
    <details className="group rounded-xl border border-border/50 bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm nhân viên</span>
          <span className="mt-1 block text-sm font-normal text-muted-foreground">Tạo thông tin đăng nhập cho thành viên mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/60 text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <form action={action} className="grid gap-4 border-t border-border/40 p-4 sm:grid-cols-2 sm:p-5">
        <label className="grid gap-1.5 text-sm font-medium">
          Họ và tên
          <input name="fullName" autoComplete="name" required maxLength={150} className={`${fieldClass} font-normal`} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Tên đăng nhập
          <input name="username" autoComplete="username" required maxLength={100} className={`${fieldClass} font-normal`} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          <span className="flex items-center gap-1">
            Mật khẩu tạm thời
            <HelpTip label="Mật khẩu tạm thời" text="Tối thiểu 10 ký tự. Nhân viên có thể đổi sau khi đăng nhập." />
          </span>
          <input name="password" type="password" autoComplete="new-password" minLength={10} required className={`${fieldClass} font-normal sm:max-w-md`} />
        </label>
        {state.error && <p className="text-sm text-destructive sm:col-span-2" role="alert">{state.error}</p>}
        {state.ok && <p className="text-sm text-foreground sm:col-span-2" role="status">Đã tạo nhân viên.</p>}
        <div className="sm:col-span-2">
          <button disabled={pending} type="submit" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
            {pending ? "Đang lưu…" : "Lưu tài khoản"}
          </button>
        </div>
      </form>
    </details>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  const inputId = `new-password-${id}`;

  return (
    <form action={action} className="grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_auto] sm:items-end">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={inputId} className="grid gap-1 text-xs font-medium text-muted-foreground">
        Mật khẩu mới
        <input
          id={inputId}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
          className={`${fieldClass} text-sm font-normal`}
        />
      </label>
      <button disabled={pending} type="submit" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border/60 px-3 text-sm font-medium transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">
        {pending ? "Đang lưu…" : "Lưu mật khẩu mới"}
      </button>
      {state.error && <p className="text-xs text-destructive sm:col-span-2" role="alert">{state.error}</p>}
      {state.ok && <p className="text-xs text-foreground sm:col-span-2" role="status">Đã đổi mật khẩu.</p>}
    </form>
  );
}
