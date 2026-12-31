"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/guard";
import { type ActionResult, firstZodMessage } from "@/server/action-result";
import { settingsInputSchema, updateSettings } from "@/server/pricing-admin";

export type SettingsState = ActionResult;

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
  if (!parsed.success) return { error: firstZodMessage(parsed.error) };
  await updateSettings(parsed.data);
  revalidatePath("/admin/settings");
  revalidatePath("/");
  return { success: "Đã lưu cài đặt." };
}
