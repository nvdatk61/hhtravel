"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/guard";
import type { ActionResult } from "@/server/action-result";
import {
  createProperty,
  fieldErrorsOf,
  propertyInputSchema,
  setPropertyActive,
  updateProperty,
  softDeleteProperty,
} from "@/server/catalog";

export type PropertyFormState = ActionResult & {
  /** First error per field name, shown next to that input. */
  fieldErrors?: Record<string, string>;
  /** Set on a successful create; the form uses it as its key to start empty again. */
  savedAt?: number;
};

export async function createPropertyAction(
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = propertyInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  try {
    await createProperty(parsed.data);
    revalidatePath("/admin/properties");
    revalidatePath("/stays");
    revalidatePath("/");
    return { success: "Đã tạo cơ sở lưu trú.", savedAt: Date.now() };
  } catch {
    return { error: "Không thể tạo cơ sở lưu trú. Vui lòng thử lại." };
  }
}

export async function updatePropertyAction(
  id: number,
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = propertyInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  try {
    await updateProperty(id, parsed.data);
    revalidatePath("/admin/properties");
    revalidatePath(`/admin/properties/${id}`);
    revalidatePath("/stays");
    revalidatePath("/employee/catalog");
    revalidatePath("/");
    return { success: "Đã cập nhật cơ sở lưu trú." };
  } catch {
    return { error: "Không thể cập nhật cơ sở lưu trú. Vui lòng thử lại." };
  }
}

export async function setPropertyStatusAction(id: number, active: boolean) {
  await requireRole("ADMIN");
  await setPropertyActive(id, active);
  revalidatePath("/admin/properties");
  revalidatePath(`/admin/properties/${id}`);
  revalidatePath("/stays");
}

export async function deletePropertyAction(id: number) {
  await requireRole("ADMIN");
  await softDeleteProperty(id);
  revalidatePath("/admin/properties");
  revalidatePath("/stays");
}
