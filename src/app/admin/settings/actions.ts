"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/guard";
import { settingsInputSchema, updateSettings } from "@/server/pricing-admin";

export type SettingsState = { error?: string; success?: string };

export async function updateSettingsAction(_: SettingsState, form: FormData): Promise<SettingsState> {
  await requireRole("ADMIN");
  const parsed = settingsInputSchema.safeParse({
    weekendDays: form.getAll("weekendDays"),
    hotline: form.get("hotline") ?? "",
    zalo: form.get("zalo") ?? "",
    email: form.get("email") ?? "",
    facebookUrl: form.get("facebookUrl") ?? "",
    address: form.get("address") ?? "",
    hours: form.get("hours") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  await updateSettings(parsed.data);
  revalidatePath("/admin/settings");
  revalidatePath("/");
  return { success: "Đã lưu cài đặt." };
}
