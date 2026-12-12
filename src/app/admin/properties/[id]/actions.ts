"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/guard";
import {
  createProduct,
  productDetailsInputSchema,
  productInputSchema,
  productPriceInputSchema,
  updateProductDetails,
  setProductActive,
  updateProductPrices,
  softDeleteProduct,
} from "@/server/catalog";
import type { PropertyFormState } from "../actions";

export async function createProductAction(
  propertyId: number,
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = productInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Vui lòng kiểm tra lại thông tin sản phẩm và giá." };

  try {
    await createProduct(propertyId, parsed.data);
    revalidatePath(`/admin/properties/${propertyId}`);
    revalidatePath("/admin/properties");
    revalidatePath("/employee/catalog");
    revalidatePath("/stays");
    return { success: "Đã tạo sản phẩm và bảng giá." };
  } catch (error) {
    if (error instanceof Error && error.message === "PROPERTY_NOT_FOUND") {
      return { error: "Không tìm thấy cơ sở lưu trú." };
    }
    return { error: "Không thể tạo sản phẩm. Mã sản phẩm có thể đã được sử dụng." };
  }
}

export async function updateProductDetailsAction(
  propertyId: number,
  productId: number,
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = productDetailsInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: "Vui lòng kiểm tra lại thông tin sản phẩm." };
  }

  try {
    await updateProductDetails(propertyId, productId, parsed.data);
    revalidatePath(`/admin/properties/${propertyId}`);
    revalidatePath("/employee/catalog");
    revalidatePath("/stays");
    return { success: "Đã cập nhật thông tin sản phẩm." };
  } catch (error) {
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return { error: "Không tìm thấy sản phẩm." };
    }
    return { error: "Không thể lưu sản phẩm. Mã sản phẩm có thể đã được sử dụng." };
  }
}

export async function updateProductPricesAction(
  propertyId: number,
  productId: number,
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  const parsed = productPriceInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Giá phải là số nguyên không âm hợp lệ." };

  try {
    await updateProductPrices(propertyId, productId, parsed.data);
    revalidatePath(`/admin/properties/${propertyId}`);
    revalidatePath("/employee/catalog");
    revalidatePath("/stays");
    return { success: "Đã cập nhật giá." };
  } catch (error) {
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return { error: "Không tìm thấy sản phẩm." };
    }
    return { error: "Không thể cập nhật giá. Vui lòng thử lại." };
  }
}

export async function setProductStatusAction(
  propertyId: number,
  productId: number,
  active: boolean,
) {
  await requireRole("ADMIN");
  await setProductActive(propertyId, productId, active);
  revalidatePath(`/admin/properties/${propertyId}`);
  revalidatePath("/employee/catalog");
  revalidatePath("/stays");
}

export async function deleteProductAction(propertyId: number, productId: number) {
  await requireRole("ADMIN");
  await softDeleteProduct(propertyId, productId);
  revalidatePath(`/admin/properties/${propertyId}`);
  revalidatePath("/employee/catalog");
  revalidatePath("/stays");
}
