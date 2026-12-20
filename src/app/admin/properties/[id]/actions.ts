"use server";

import { del, head } from "@vercel/blob";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { media, products } from "@/db/schema";
import { ALLOWED_MEDIA_TYPES, maxBytesFor, productMediaPathPattern } from "@/lib/media";
import { requireRole } from "@/server/auth/guard";
import {
  createProduct,
  fieldErrorsOf,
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
  if (!parsed.success) {
    return { error: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  try {
    await createProduct(propertyId, parsed.data);
    revalidatePath(`/admin/properties/${propertyId}`);
    revalidatePath("/admin/properties");
    revalidatePath("/employee/catalog");
    revalidatePath("/stays");
    return { success: "Đã tạo sản phẩm và bảng giá.", savedAt: Date.now() };
  } catch (error) {
    if (error instanceof Error && error.message === "PROPERTY_NOT_FOUND") {
      return { error: "Không tìm thấy cơ sở lưu trú." };
    }
    return { error: "Không thể tạo sản phẩm. Vui lòng thử lại." };
  }
}

function revalidateProductMedia(propertyId: number) {
  revalidatePath(`/admin/properties/${propertyId}`);
  revalidatePath("/employee/catalog");
  revalidatePath("/stays");
}

export async function addProductMediaAction(
  propertyId: number,
  productId: number,
  pathname: string,
  originalName: string,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  if (!Number.isSafeInteger(productId) || !productMediaPathPattern(productId).test(pathname)) {
    return { error: "Tệp tải lên không hợp lệ." };
  }

  try {
    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          eq(products.id, productId),
          eq(products.propertyId, propertyId),
          isNull(products.deletedAt),
        ),
      )
      .limit(1);
    if (!product) return { error: "Không tìm thấy sản phẩm." };

    const blob = await head(pathname);
    if (
      blob.pathname !== pathname ||
      !ALLOWED_MEDIA_TYPES.includes(blob.contentType) ||
      blob.size < 1 ||
      blob.size > maxBytesFor(blob.contentType)
    ) {
      return { error: "Định dạng hoặc dung lượng tệp không được hỗ trợ." };
    }

    const safeName = originalName
      .replaceAll("/", "_")
      .replaceAll("\\", "_")
      .replace(/[\u0000-\u001f]/g, "_")
      .trim()
      .slice(0, 255) || "media";
    await db.transaction(async (tx) => {
      const [cover] = await tx
        .select({ id: media.id })
        .from(media)
        .where(and(eq(media.productId, productId), eq(media.isCover, true)))
        .limit(1);
      await tx.insert(media).values({
        propertyId: null,
        productId,
        mediaType: blob.contentType.startsWith("image/") ? "IMAGE" : "VIDEO",
        fileUrl: blob.url,
        thumbnailUrl: blob.contentType.startsWith("image/") ? blob.url : null,
        fileName: safeName,
        mimeType: blob.contentType,
        sizeBytes: blob.size,
        status: "READY",
        isCover: !cover,
      });
    });
    revalidateProductMedia(propertyId);
    return { success: "Đã tải tệp lên." };
  } catch (error) {
    console.error("media action failed:", error instanceof Error ? error.message : error);
    return { error: "Không thể lưu tệp. Hãy thử lại." };
  }
}

export async function setProductMediaCoverAction(
  propertyId: number,
  productId: number,
  mediaId: number,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  try {
    const [target] = await db
      .select({ id: media.id })
      .from(media)
      .innerJoin(products, eq(media.productId, products.id))
      .where(
        and(eq(media.id, mediaId), eq(media.productId, productId), eq(products.propertyId, propertyId)),
      )
      .limit(1);
    if (!target) return { error: "Không tìm thấy ảnh hoặc video." };
    await db.transaction(async (tx) => {
      await tx
        .update(media)
        .set({ isCover: false })
        .where(and(eq(media.productId, productId), eq(media.isCover, true)));
      await tx.update(media).set({ isCover: true }).where(eq(media.id, mediaId));
    });
    revalidateProductMedia(propertyId);
    return { success: "Đã cập nhật ảnh đại diện." };
  } catch (error) {
    console.error("media action failed:", error instanceof Error ? error.message : error);
    return { error: "Không thể cập nhật ảnh đại diện." };
  }
}

export async function deleteProductMediaAction(
  propertyId: number,
  productId: number,
  mediaId: number,
): Promise<PropertyFormState> {
  await requireRole("ADMIN");
  try {
    const [target] = await db
      .select({ id: media.id, fileUrl: media.fileUrl, isCover: media.isCover })
      .from(media)
      .innerJoin(products, eq(media.productId, products.id))
      .where(
        and(eq(media.id, mediaId), eq(media.productId, productId), eq(products.propertyId, propertyId)),
      )
      .limit(1);
    if (!target) return { error: "Không tìm thấy ảnh hoặc video." };

    await del(target.fileUrl);
    await db.delete(media).where(and(eq(media.id, mediaId), eq(media.productId, productId)));
    if (target.isCover) {
      const [nextCover] = await db
        .select({ id: media.id })
        .from(media)
        .where(eq(media.productId, productId))
        .orderBy(media.displayOrder, media.createdAt)
        .limit(1);
      if (nextCover) {
        await db.update(media).set({ isCover: true }).where(eq(media.id, nextCover.id));
      }
    }
    revalidateProductMedia(propertyId);
    return { success: "Đã xóa tệp." };
  } catch (error) {
    console.error("media action failed:", error instanceof Error ? error.message : error);
    return { error: "Không thể xóa tệp. Hãy thử lại." };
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
    return { error: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: fieldErrorsOf(parsed.error) };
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
    return { error: "Không thể lưu sản phẩm. Vui lòng thử lại." };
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
  if (!parsed.success) {
    return { error: "Giá phải là số nguyên không âm hợp lệ.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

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
