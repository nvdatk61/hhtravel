"use client";

import { useActionState } from "react";
import {
  createEmployeeAction,
  resetPasswordAction,
  type ActionState,
} from "./actions";

const initial: ActionState = {};

export function CreateEmployeeForm() {
  const [state, action, pending] = useActionState(createEmployeeAction, initial);
  return (
    <form action={action} className="mb-8 grid gap-2 rounded border p-4">
      <h2 className="font-semibold">Thêm nhân viên</h2>
      <input name="fullName" placeholder="Họ tên" required className="rounded border px-3 py-2" />
      <input
        name="username"
        placeholder="Tên đăng nhập"
        required
        className="rounded border px-3 py-2"
      />
      <input
        name="password"
        type="password"
        placeholder="Mật khẩu (tối thiểu 10 ký tự)"
        autoComplete="new-password"
        required
        className="rounded border px-3 py-2"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-700">Đã tạo nhân viên.</p>}
      <button disabled={pending} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">
        Tạo
      </button>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input
        name="password"
        type="password"
        placeholder="Mật khẩu mới"
        autoComplete="new-password"
        required
        className="rounded border px-2 py-1 text-sm"
      />
      <button disabled={pending} className="text-sm underline">
        Đặt lại
      </button>
      {state.error && <span className="text-xs text-red-600">{state.error}</span>}
      {state.ok && <span className="text-xs text-green-700">Đã đổi</span>}
    </form>
  );
}
