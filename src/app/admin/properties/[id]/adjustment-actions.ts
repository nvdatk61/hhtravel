"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/server/auth/guard";
import {
  addAdjustment,
  addExtra,
  adjustmentInputSchema,
  deleteAdjustment,
  deleteExtra,
  extraInputSchema,
  holidayPriceInputSchema,
  setProductHolidayPrice,
} from "@/server/pricing-admin";

export type AdjustmentState = { error?: string; success?: string; savedAt?: number };
type Kind = "surcharge" | "promotion";

function refresh(propertyId: number) {
  revalidatePath(`/admin/properties/${propertyId}`);
  revalidatePath("/employee/catalog");
}

const idSchema = z.number().int().positive();

export async function addAdjustmentAction(
  kind: Kind,
  propertyId: number,
  productId: number,
  _: AdjustmentState,
  form: FormData,
): Promise<AdjustmentState> {
  await requireRole("ADMIN");
  const parsed = adjustmentInputSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Nội dung và số tiền (số nguyên không âm) là bắt buộc." };
  try {
    await addAdjustment(kind, propertyId, productId, parsed.data);
  } catch {
    return { error: "Không thể lưu. Vui lòng thử lại." };
  }
  refresh(propertyId);
  return { success: "Đã thêm.", savedAt: Date.now() };
}

export async function deleteAdjustmentAction(
  kind: Kind,
  propertyId: number,
  productId: number,
  id: number,
) {
  await requireRole("ADMIN");
  idSchema.parse(id);
  await deleteAdjustment(kind, propertyId, productId, id);
  refresh(propertyId);
}

/** Empty price removes the holiday price so the product falls back to weekend/weekday. */
export async function setHolidayPriceAction(
  propertyId: number,
  productId: number,
  holidayId: number,
  _: AdjustmentState,
  form: FormData,
): Promise<AdjustmentState> {
  await requireRole("ADMIN");
  const raw = String(form.get("price") ?? "").trim();
  let price: number | null = null;
  if (raw !== "") {
    const parsed = holidayPriceInputSchema.safeParse({ price: raw });
    if (!parsed.success) return { error: "Giá phải là số nguyên không âm." };
    price = parsed.data.price;
  }
  try {
    await setProductHolidayPrice(propertyId, productId, holidayId, price);
  } catch {
    return { error: "Không thể lưu giá." };
  }
  refresh(propertyId);
  return { success: price === null ? "Đã xóa giá lễ." : "Đã lưu." };
}

export async function addExtraAction(
  propertyId: number,
  productId: number,
  _: AdjustmentState,
  form: FormData,
): Promise<AdjustmentState> {
  await requireRole("ADMIN");
  const parsed = extraInputSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vui lòng nhập tên mục và nội dung." };
  try {
    await addExtra(propertyId, productId, parsed.data);
  } catch {
    return { error: "Không thể lưu. Vui lòng thử lại." };
  }
  refresh(propertyId);
  return { success: "Đã thêm.", savedAt: Date.now() };
}

export async function deleteExtraAction(propertyId: number, productId: number, id: number) {
  await requireRole("ADMIN");
  idSchema.parse(id);
  await deleteExtra(propertyId, productId, id);
  refresh(propertyId);
}
