"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { Field, FormMessage, inputClass, primaryButtonClass } from "@/components/form";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.username({
      username: String(form.get("username") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (error) {
      // A locked account answers exactly like a wrong password (401), on purpose, so a
      // failed login never reveals whether an account exists or is currently locked. 429
      // only comes from the shared request-rate limit, unrelated to any one account.
      setError(
        error.status === 429
          ? "Bạn đã thử quá nhiều lần. Vui lòng đợi một chút rồi thử lại."
          : "Sai tên đăng nhập hoặc mật khẩu.",
      );
      return;
    }
    router.push("/post-login");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <Field label="Tên đăng nhập">
        <input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required className={inputClass} />
      </Field>
      <Field label="Mật khẩu">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      {error ? <FormMessage error={error} /> : null}
      <button type="submit" disabled={busy} aria-busy={busy} className={`${primaryButtonClass} w-full`}>
        {busy ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
