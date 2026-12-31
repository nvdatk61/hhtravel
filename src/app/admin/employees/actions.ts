"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/server/auth/guard";
import { firstZodMessage } from "@/server/action-result";
import {
  createEmployeeSchema,
  createUser,
  passwordSchema,
  resetEmployeePassword,
  setEmployeeActive,
} from "@/server/employees";

export type ActionState = { error?: string; ok?: boolean };

export async function createEmployeeAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const parsed = createEmployeeSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstZodMessage(parsed.error) };
  try {
    await createUser({ ...parsed.data, role: "EMPLOYEE" });
  } catch (e) {
    if (e instanceof Error && e.message === "USERNAME_TAKEN") {
      return { error: "Tên đăng nhập đã tồn tại" };
    }
    console.error("createEmployeeAction failed:", e instanceof Error ? e.message : e);
    return { error: "Không thể lưu lúc này (có thể mất kết nối cơ sở dữ liệu). Vui lòng thử lại." };
  }
  revalidatePath("/admin/employees");
  return { ok: true };
}

const idSchema = z.string().min(1);

export async function setActiveAction(form: FormData) {
  await requireRole("ADMIN");
  await setEmployeeActive(
    idSchema.parse(form.get("id")),
    form.get("isActive") === "true",
  );
  revalidatePath("/admin/employees");
}

export async function resetPasswordAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const id = idSchema.safeParse(form.get("id"));
  const password = passwordSchema.safeParse(form.get("password"));
  if (!id.success || !password.success) {
    return { error: password.error ? firstZodMessage(password.error) : "Dữ liệu không hợp lệ" };
  }
  try {
    await resetEmployeePassword(id.data, password.data);
  } catch (e) {
    console.error("resetPasswordAction failed:", e instanceof Error ? e.message : e);
    return { error: "Không thể lưu lúc này (có thể mất kết nối cơ sở dữ liệu). Vui lòng thử lại." };
  }
  return { ok: true };
}
