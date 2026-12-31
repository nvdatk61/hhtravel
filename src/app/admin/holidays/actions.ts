"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/server/auth/guard";
import { type ActionResult, firstZodMessage } from "@/server/action-result";
import {
  createHoliday,
  holidayInputSchema,
  setHolidayActive,
  updateHoliday,
} from "@/server/pricing-admin";

export type FormState = ActionResult;

function refresh() {
  revalidatePath("/admin/holidays");
  revalidatePath("/admin/properties", "layout");
  revalidatePath("/employee/catalog");
}

function describe(error: unknown): string {
  if (error instanceof Error && error.message === "HOLIDAY_OVERLAP") {
    return "Khoảng ngày bị trùng với một kỳ nghỉ đang bật khác.";
  }
  if (error instanceof Error && error.message === "HOLIDAY_NOT_FOUND") {
    return "Không tìm thấy kỳ nghỉ.";
  }
  return "Không thể lưu. Vui lòng thử lại.";
}

export async function createHolidayAction(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("ADMIN");
  const parsed = holidayInputSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstZodMessage(parsed.error) };
  try {
    await createHoliday(parsed.data);
  } catch (error) {
    return { error: describe(error) };
  }
  refresh();
  return { success: "Đã thêm kỳ nghỉ." };
}

export async function updateHolidayAction(
  id: number,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  await requireRole("ADMIN");
  const parsed = holidayInputSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstZodMessage(parsed.error) };
  try {
    await updateHoliday(id, parsed.data);
  } catch (error) {
    return { error: describe(error) };
  }
  refresh();
  return { success: "Đã cập nhật kỳ nghỉ." };
}

export async function setHolidayActiveAction(form: FormData) {
  await requireRole("ADMIN");
  const id = z.coerce.number().int().positive().parse(form.get("id"));
  try {
    await setHolidayActive(id, form.get("isActive") === "true");
  } catch (error) {
    // Re-enabling a period that now overlaps is rejected; the list stays unchanged.
    if (!(error instanceof Error && error.message === "HOLIDAY_OVERLAP")) throw error;
  }
  refresh();
}
