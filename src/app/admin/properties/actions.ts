"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/guard";
import {
  createProperty,
  propertyInputSchema,
  setPropertyActive,
  updateProperty,
  softDeleteProperty,
} from "@/server/catalog";

export type PropertyFormState = { error?: string; success?: string };

export async function createPropertyAction(
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = propertyInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Vui lòng kiểm tra lại các trường bắt buộc." };

  try {
    await createProperty(parsed.data);
    revalidatePath("/admin/properties");
    revalidatePath("/stays");
    return { success: "Đã tạo cơ sở lưu trú." };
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
  if (!parsed.success) return { error: "Vui lòng kiểm tra lại các trường bắt buộc." };

  try {
    await updateProperty(id, parsed.data);
    revalidatePath("/admin/properties");
    revalidatePath(`/admin/properties/${id}`);
    revalidatePath("/stays");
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
