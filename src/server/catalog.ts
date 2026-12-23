import "server-only";

import { and, asc, count, desc, eq, gte, inArray, lte, isNotNull, isNull, like, or, sql, type SQL } from "drizzle-orm";
import type { AnyColumn } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  accommodationTypes,
  holidayPeriods,
  media,
  productHolidayPrices,
  productExtras,
  productPrices,
  productPromotions,
  productSurcharges,
  products,
  properties,
  user,
} from "@/db/schema";
import { moneyField, provinceField } from "@/lib/validation";
import { FOLD_FROM, FOLD_TO, foldForSearch, normalizeKeywords } from "@/lib/search";
import { isWardOf } from "@/lib/wards";
import { requireRole } from "@/server/auth/guard";

/** Escapes LIKE wildcards so user input is matched literally. */
export const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);

/** SQL twin of `foldForSearch`: lower case without Vietnamese diacritics. */
const folded = (column: AnyColumn) =>
  sql`lower(translate(coalesce(${column}, ''), ${FOLD_FROM}, ${FOLD_TO}))`;

/**
 * Accent- and case-insensitive "contains" match of the query against any of the columns.
 * Returns undefined for an empty query.
 */
export function keywordMatch(query: string | undefined, columns: AnyColumn[]): SQL | undefined {
  const term = foldForSearch(query ?? "");
  if (!term) return undefined;
  const pattern = `%${escapeLike(term)}%`;
  return or(...columns.map((column) => like(folded(column), pattern)));
}

const optionalInteger = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
);
const optionalGuestCount = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(1).max(100).optional(),
);

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().or(z.literal(""));

export const propertyInputSchema = z
  .object({
    typeId: z.coerce.number({ error: "Vui lòng chọn loại hình" }).int().positive("Vui lòng chọn loại hình"),
    publicName: z.string().trim().min(2, "Tên cơ sở cần ít nhất 2 ký tự").max(150, "Tên cơ sở tối đa 150 ký tự"),
    searchKeywords: optionalText(1000, "Từ khoá tìm kiếm tối đa 1000 ký tự"),
    province: provinceField,
    ward: optionalText(100, "Khu vực không hợp lệ"),
    exactAddress: optionalText(1000, "Địa chỉ tối đa 1000 ký tự"),
    description: optionalText(5000, "Mô tả tối đa 5000 ký tự"),
  })
  .refine((input) => !input.ward || isWardOf(input.province, input.ward), {
    path: ["ward"],
    message: "Hãy chọn khu vực trong danh sách của tỉnh/ thành phố đã chọn",
  });

export const productInputSchema = z.object({
  productName: z.string().trim().min(1, "Vui lòng nhập mã phòng hoặc số phòng").max(150, "Tối đa 150 ký tự"),
  publicName: z.string().trim().min(2, "Vui lòng chọn hoặc nhập hạng phòng").max(150, "Tối đa 150 ký tự"),
  view: optionalText(100, "View tối đa 100 ký tự"),
  description: optionalText(5000, "Mô tả tối đa 5000 ký tự"),
  maxGuests: optionalGuestCount,
  beds: optionalInteger.refine((value) => value === undefined || value <= 200, "Tối đa 200 giường"),
  weekdayPrice: moneyField,
  weekendPrice: moneyField,
});

export const productDetailsInputSchema = productInputSchema.omit({
  weekdayPrice: true,
  weekendPrice: true,
});

export const productPriceInputSchema = z.object({
  weekdayPrice: moneyField,
  weekendPrice: moneyField,
});

// Employees and admins search by keyword (name, search keywords, place, room) and by nightly price range.
/** Empty form fields ("") mean "no bound". */
const priceBound = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number({ message: "Giá phải là số." }).int("Giá phải là số nguyên.").min(0, "Giá không được âm.").max(1_000_000_000_000).optional(),
);

export const employeeFilterSchema = z
  .object({
    q: z.string().trim().max(100, "Nội dung tìm kiếm quá dài. Hãy rút gọn lại.").optional(),
    minPrice: priceBound,
    maxPrice: priceBound,
  })
  .refine((value) => value.minPrice === undefined || value.maxPrice === undefined || value.minPrice <= value.maxPrice, {
    message: "Giá từ phải nhỏ hơn hoặc bằng giá đến.",
    path: ["maxPrice"],
  });

export type PropertyInput = z.infer<typeof propertyInputSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductDetailsInput = z.infer<typeof productDetailsInputSchema>;
export type EmployeeFilters = z.infer<typeof employeeFilterSchema>;
export type ProductPriceInput = z.infer<typeof productPriceInputSchema>;

/** First validation message per field, for showing errors next to the inputs. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !result[key]) result[key] = issue.message;
  }
  return result;
}

export async function listAccommodationTypes() {
  await requireRole("ADMIN");
  return db
    .select({ id: accommodationTypes.id, name: accommodationTypes.name })
    .from(accommodationTypes)
    .where(eq(accommodationTypes.isActive, true))
    .orderBy(asc(accommodationTypes.name));
}

export async function listAdminProperties() {
  await requireRole("ADMIN");
  return db
    .select({
      id: properties.id,
      publicId: properties.publicId,
      publicName: properties.publicName,
      searchKeywords: properties.searchKeywords,
      province: properties.province,
      ward: properties.ward,
      isActive: properties.isActive,
      productCount: count(products.id),
    })
    .from(properties)
    .leftJoin(
      products,
      and(eq(products.propertyId, properties.id), isNull(products.deletedAt)),
    )
    .where(isNull(properties.deletedAt))
    .groupBy(properties.id)
    .orderBy(asc(properties.publicName));
}

export async function getAdminOverview() {
  await requireRole("ADMIN");

  const [propertyStats, productStats, employeeStats, recentProperties] = await Promise.all([
    db
      .select({
        total: count(),
        active: sql<number>`count(*) filter (where ${properties.isActive})::int`,
      })
      .from(properties)
      .where(isNull(properties.deletedAt)),
    db
      .select({
        total: count(),
        active: sql<number>`count(*) filter (where ${products.isActive} and ${properties.isActive})::int`,
      })
      .from(products)
      .innerJoin(properties, eq(products.propertyId, properties.id))
      .where(and(isNull(products.deletedAt), isNull(properties.deletedAt))),
    db
      .select({
        total: count(),
        active: sql<number>`count(*) filter (where ${user.isActive})::int`,
      })
      .from(user)
      .where(eq(user.role, "EMPLOYEE")),
    db
      .select({
        id: properties.id,
        publicName: properties.publicName,
        province: properties.province,
        isActive: properties.isActive,
        updatedAt: properties.updatedAt,
        productCount: count(products.id),
      })
      .from(properties)
      .leftJoin(
        products,
        and(eq(products.propertyId, properties.id), isNull(products.deletedAt)),
      )
      .where(isNull(properties.deletedAt))
      .groupBy(properties.id)
      .orderBy(desc(properties.updatedAt))
      .limit(5),
  ]);

  return {
    properties: propertyStats[0] ?? { total: 0, active: 0 },
    products: productStats[0] ?? { total: 0, active: 0 },
    employees: employeeStats[0] ?? { total: 0, active: 0 },
    recentProperties,
  };
}

export async function getAdminProperty(id: number) {
  await requireRole("ADMIN");
  const [property] = await db
    .select({
      id: properties.id,
      typeId: properties.typeId,
      publicName: properties.publicName,
      searchKeywords: properties.searchKeywords,
      province: properties.province,
      ward: properties.ward,
      exactAddress: properties.exactAddress,
      description: properties.description,
      isActive: properties.isActive,
      typeName: accommodationTypes.name,
    })
    .from(properties)
    .innerJoin(accommodationTypes, eq(properties.typeId, accommodationTypes.id))
    .where(and(eq(properties.id, id), isNull(properties.deletedAt)))
    .limit(1);

  return property ?? null;
}

export async function listAdminProducts(propertyId: number) {
  await requireRole("ADMIN");
  const productRows = await db
    .select({
      id: products.id,
      productName: products.productName,
      publicName: products.publicName,
      view: products.view,
      description: products.description,
      maxGuests: products.maxGuests,
      beds: products.beds,
      isActive: products.isActive,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
    .where(and(eq(products.propertyId, propertyId), isNull(products.deletedAt)))
    .orderBy(asc(products.productName), asc(products.id));

  const productMedia = await db
    .select({
      id: media.id,
      productId: media.productId,
      fileUrl: media.fileUrl,
      mediaType: media.mediaType,
      fileName: media.fileName,
      isCover: media.isCover,
      displayOrder: media.displayOrder,
    })
    .from(media)
    .where(
      and(
        inArray(media.productId, productRows.map((product) => product.id)),
        eq(media.status, "READY"),
      ),
    )
    .orderBy(asc(media.displayOrder), asc(media.createdAt));
  const mediaByProductId = new Map<number, typeof productMedia>();
  for (const item of productMedia) {
    if (item.productId === null) continue;
    const items = mediaByProductId.get(item.productId) ?? [];
    items.push(item);
    mediaByProductId.set(item.productId, items);
  }
  return productRows.map((product) => ({
    ...product,
    media: mediaByProductId.get(product.id) ?? [],
  }));
}

export async function createProperty(input: PropertyInput) {
  await requireRole("ADMIN");
  const [created] = await db
    .insert(properties)
    .values({
      typeId: input.typeId,
      publicName: input.publicName,
      searchKeywords: normalizeKeywords(input.searchKeywords),
      province: input.province,
      ward: input.ward || null,
      exactAddress: input.exactAddress || null,
      description: input.description || null,
    })
    .returning({ id: properties.id });
  return created.id;
}

export async function updateProperty(id: number, input: PropertyInput) {
  await requireRole("ADMIN");
  const [updated] = await db
    .update(properties)
    .set({
      typeId: input.typeId,
      publicName: input.publicName,
      searchKeywords: normalizeKeywords(input.searchKeywords),
      province: input.province,
      ward: input.ward || null,
      exactAddress: input.exactAddress || null,
      description: input.description || null,
      updatedAt: new Date(),
    })
    .where(and(eq(properties.id, id), isNull(properties.deletedAt)))
    .returning({ id: properties.id });
  if (!updated) throw new Error("PROPERTY_NOT_FOUND");
}

export async function setPropertyActive(id: number, active: boolean) {
  await requireRole("ADMIN");
  await db
    .update(properties)
    .set({ isActive: active, updatedAt: new Date() })
    .where(and(eq(properties.id, id), isNull(properties.deletedAt)));
}

export async function softDeleteProperty(id: number) {
  await requireRole("ADMIN");
  await db
    .update(properties)
    .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
    .where(and(eq(properties.id, id), isNull(properties.deletedAt)));
}

export async function createProduct(propertyId: number, input: ProductInput) {
  await requireRole("ADMIN");
  const [property] = await db
    .select({ id: properties.id })
    .from(properties)
    .where(and(eq(properties.id, propertyId), isNull(properties.deletedAt)))
    .limit(1);
  if (!property) throw new Error("PROPERTY_NOT_FOUND");

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(products)
      .values({
        propertyId,
        productName: input.productName,
        publicName: input.publicName,
        view: input.view || null,
        description: input.description || null,
        maxGuests: Number.isInteger(input.maxGuests) ? input.maxGuests : null,
        beds: Number.isInteger(input.beds) ? input.beds : null,
      })
      .returning({ id: products.id });
    await tx.insert(productPrices).values({
      productId: created.id,
      weekdayPrice: input.weekdayPrice,
      weekendPrice: input.weekendPrice,
    });
    return created.id;
  });
}

export async function updateProductDetails(
  propertyId: number,
  productId: number,
  input: ProductDetailsInput,
) {
  await requireRole("ADMIN");
  const [updated] = await db
    .update(products)
    .set({
      productName: input.productName,
      publicName: input.publicName,
      view: input.view || null,
      description: input.description || null,
      maxGuests: input.maxGuests ?? null,
      beds: input.beds ?? null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(products.id, productId),
        eq(products.propertyId, propertyId),
        isNull(products.deletedAt),
      ),
    )
    .returning({ id: products.id });

  if (!updated) throw new Error("PRODUCT_NOT_FOUND");
}

export async function updateProductPrices(
  propertyId: number,
  productId: number,
  input: ProductPriceInput,
) {
  await requireRole("ADMIN");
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
  if (!product) throw new Error("PRODUCT_NOT_FOUND");

  await db
    .insert(productPrices)
    .values({ productId, ...input })
    .onConflictDoUpdate({
      target: productPrices.productId,
      set: { ...input, updatedAt: new Date() },
    });
}

export async function setProductActive(propertyId: number, productId: number, active: boolean) {
  await requireRole("ADMIN");
  await db
    .update(products)
    .set({ isActive: active, updatedAt: new Date() })
    .where(
      and(
        eq(products.id, productId),
        eq(products.propertyId, propertyId),
        isNull(products.deletedAt),
      ),
    );
}

export async function softDeleteProduct(propertyId: number, productId: number) {
  await requireRole("ADMIN");
  await db
    .update(products)
    .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
    .where(
      and(
        eq(products.id, productId),
        eq(products.propertyId, propertyId),
        isNull(products.deletedAt),
      ),
    );
}

/**
 * Employee lookup, used to advise customers and quote them. Includes the nightly prices
 * (weekday, weekend, holiday prices of active holidays that have not ended yet) and the
 * surcharge/promotion amounts. Customers never see any of this: public queries select no price.
 */
export async function listEmployeeCatalog(filters: EmployeeFilters) {
  await requireRole("ADMIN", "EMPLOYEE");
  const conditions = [
    eq(properties.isActive, true),
    isNull(properties.deletedAt),
    eq(products.isActive, true),
    isNull(products.deletedAt),
  ];

  const match = keywordMatch(filters.q, [
    properties.publicName,
    properties.searchKeywords,
    properties.province,
    properties.ward,
    products.productName,
    products.publicName,
    products.view,
  ]);
  if (match) conditions.push(match);

  // Price range: the weekday or the weekend price falls inside it. Products without a price never match.
  const { minPrice, maxPrice } = filters;
  if (minPrice !== undefined || maxPrice !== undefined) {
    const inRange = (column: typeof productPrices.weekdayPrice) =>
      and(
        minPrice === undefined ? undefined : gte(column, minPrice),
        maxPrice === undefined ? undefined : lte(column, maxPrice),
      )!;
    conditions.push(or(inRange(productPrices.weekdayPrice), inRange(productPrices.weekendPrice))!);
  }

  const rows = await db
    .select({
      propertyId: properties.id,
      propertyName: properties.publicName,
      province: properties.province,
      ward: properties.ward,
      exactAddress: properties.exactAddress,
      productId: products.id,
      roomNumber: products.productName,
      roomClass: products.publicName,
      view: products.view,
      description: products.description,
      maxGuests: products.maxGuests,
      beds: products.beds,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .innerJoin(properties, eq(products.propertyId, properties.id))
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
    .where(and(...conditions))
    .orderBy(asc(properties.publicName), asc(products.productName), asc(products.id));

  if (rows.length === 0) return [];

  const productIds = [...new Set(rows.map((row) => row.productId))];
  const propertyIds = [...new Set(rows.map((row) => row.propertyId))];
  const todayInVietnam = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const [mediaRows, surchargeRows, promotionRows, extraRows, holidayRows] = await Promise.all([
    db
      .select({
        id: media.id,
        productId: media.productId,
        propertyId: media.propertyId,
        mediaType: media.mediaType,
        isCover: media.isCover,
        displayOrder: media.displayOrder,
      })
      .from(media)
      .where(
        and(
          eq(media.status, "READY"),
          or(inArray(media.productId, productIds), inArray(media.propertyId, propertyIds)),
        ),
      )
      .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt)),
    db
      .select({ productId: productSurcharges.productId, content: productSurcharges.content, amount: productSurcharges.amount })
      .from(productSurcharges)
      .where(inArray(productSurcharges.productId, productIds))
      .orderBy(asc(productSurcharges.id)),
    db
      .select({ productId: productPromotions.productId, content: productPromotions.content, amount: productPromotions.amount })
      .from(productPromotions)
      .where(inArray(productPromotions.productId, productIds))
      .orderBy(asc(productPromotions.id)),
    db
      .select({ productId: productExtras.productId, label: productExtras.label, content: productExtras.content })
      .from(productExtras)
      .where(inArray(productExtras.productId, productIds))
      .orderBy(asc(productExtras.id)),
    db
      .select({
        productId: productHolidayPrices.productId,
        name: holidayPeriods.name,
        startDate: holidayPeriods.startDate,
        endDate: holidayPeriods.endDate,
        price: productHolidayPrices.price,
      })
      .from(productHolidayPrices)
      .innerJoin(holidayPeriods, eq(productHolidayPrices.holidayId, holidayPeriods.id))
      .where(
        and(
          inArray(productHolidayPrices.productId, productIds),
          eq(holidayPeriods.isActive, true),
          gte(holidayPeriods.endDate, todayInVietnam),
        ),
      )
      .orderBy(asc(holidayPeriods.startDate)),
  ]);

  return rows.map((row) => ({
    ...row,
    media: mediaRows
      .filter((item) => item.productId === row.productId || item.propertyId === row.propertyId)
      .map(({ productId: _productId, propertyId: _propertyId, ...item }) => item),
    surcharges: surchargeRows.filter((item) => item.productId === row.productId),
    promotions: promotionRows.filter((item) => item.productId === row.productId),
    extras: extraRows.filter((item) => item.productId === row.productId),
    holidayPrices: holidayRows
      .filter((item) => item.productId === row.productId)
      .map(({ productId: _productId, ...item }) => item),
  }));
}

export type EmployeeCatalogRow = Awaited<ReturnType<typeof listEmployeeCatalog>>[number];

/**
 * Public catalog. The keyword is matched, ignoring accents and case, against the public name,
 * the hidden search keywords and the place, so "Sài Gòn" finds a property in TP. Hồ Chí Minh.
 * The keywords themselves are never selected for customers.
 */
export async function listPublicProperties(query?: string) {
  const conditions = [eq(properties.isActive, true), isNull(properties.deletedAt)];
  const match = keywordMatch(query, [
    properties.publicName,
    properties.searchKeywords,
    properties.province,
    properties.ward,
  ]);
  if (match) conditions.push(match);
  const rows = await db
    .select({
      id: properties.id,
      publicId: properties.publicId,
      publicName: properties.publicName,
      province: properties.province,
      ward: properties.ward,
      description: properties.description,
      typeName: accommodationTypes.name,
      productCount: count(products.id),
    })
    .from(properties)
    .innerJoin(accommodationTypes, eq(properties.typeId, accommodationTypes.id))
    .leftJoin(
      products,
      and(
        eq(products.propertyId, properties.id),
        eq(products.isActive, true),
        isNull(products.deletedAt),
      ),
    )
    .where(and(...conditions))
    .groupBy(properties.id, accommodationTypes.name)
    .orderBy(asc(properties.province), asc(properties.publicName));

  if (rows.length === 0) return [];
  const propertyIds = rows.map((row) => row.id);
  const covers = await db
    .select({
      id: media.id,
      propertyId: sql<number>`coalesce(${media.propertyId}, ${products.propertyId})`,
      isCover: media.isCover,
      displayOrder: media.displayOrder,
    })
    .from(media)
    .leftJoin(products, eq(media.productId, products.id))
    .where(
      and(
        eq(media.mediaType, "IMAGE"),
        eq(media.status, "READY"),
        or(
          and(isNotNull(media.propertyId), inArray(media.propertyId, propertyIds)),
          and(
            isNotNull(media.productId),
            inArray(products.propertyId, propertyIds),
            eq(products.isActive, true),
            isNull(products.deletedAt),
          ),
        ),
      ),
    )
    .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt));
  const coverByProperty = new Map<number, number>();
  for (const cover of covers) {
    if (!coverByProperty.has(cover.propertyId)) coverByProperty.set(cover.propertyId, cover.id);
  }

  return rows.map(({ id, ...row }) => ({ ...row, coverMediaId: coverByProperty.get(id) ?? null }));
}

export async function getPublicProperty(publicId: string) {
  if (!z.string().uuid().safeParse(publicId).success) return null;
  const [property] = await db
    .select({
      id: properties.id,
      publicId: properties.publicId,
      publicName: properties.publicName,
      province: properties.province,
      ward: properties.ward,
      description: properties.description,
      typeName: accommodationTypes.name,
    })
    .from(properties)
    .innerJoin(accommodationTypes, eq(properties.typeId, accommodationTypes.id))
    .where(
      and(
        eq(properties.publicId, publicId),
        eq(properties.isActive, true),
        isNull(properties.deletedAt),
      ),
    )
    .limit(1);
  if (!property) return null;

  const availableProducts = await db
    .select({
      id: products.id,
      publicName: products.publicName,
      view: products.view,
      description: products.description,
      maxGuests: products.maxGuests,
      beds: products.beds,
    })
    .from(products)
    .where(
      and(
        eq(products.propertyId, property.id),
        eq(products.isActive, true),
        isNull(products.deletedAt),
      ),
    )
    .orderBy(asc(products.publicName));

  const [propertyMedia, productMedia] = await Promise.all([
    db
      .select({ id: media.id, mediaType: media.mediaType, isCover: media.isCover, displayOrder: media.displayOrder })
      .from(media)
      .where(and(eq(media.propertyId, property.id), eq(media.status, "READY")))
      .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt)),
    availableProducts.length
      ? db
          .select({ id: media.id, productId: media.productId, mediaType: media.mediaType, isCover: media.isCover, displayOrder: media.displayOrder })
          .from(media)
          .where(and(inArray(media.productId, availableProducts.map((product) => product.id)), eq(media.status, "READY")))
          .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt))
      : Promise.resolve([]),
  ]);
  const { id: _propertyId, ...publicProperty } = property;
  return {
    property: publicProperty,
    propertyMedia,
    products: availableProducts.map((product) => ({
      ...product,
      media: productMedia
        .filter((item) => item.productId === product.id)
        .map(({ productId: _productId, ...item }) => item),
    })),
  };
}

export async function getPublicProduct(publicId: string, productId: number) {
  if (!z.string().uuid().safeParse(publicId).success) return null;
  const [result] = await db
    .select({
      id: products.id,
      propertyName: properties.publicName,
      province: properties.province,
      ward: properties.ward,
      propertyPublicId: properties.publicId,
      productName: products.publicName,
      view: products.view,
      description: products.description,
      maxGuests: products.maxGuests,
      beds: products.beds,
    })
    .from(products)
    .innerJoin(properties, eq(products.propertyId, properties.id))
    .where(
      and(
        eq(properties.publicId, publicId),
        eq(properties.isActive, true),
        isNull(properties.deletedAt),
        eq(products.id, productId),
        eq(products.isActive, true),
        isNull(products.deletedAt),
      ),
    )
    .limit(1);
  if (!result) return null;

  const productMedia = await db
    .select({
      id: media.id,
      mediaType: media.mediaType,
      isCover: media.isCover,
      displayOrder: media.displayOrder,
    })
    .from(media)
    .where(and(eq(media.productId, result.id), eq(media.status, "READY")))
    .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt));
  const { id: _productId, ...publicProduct } = result;
  return { ...publicProduct, media: productMedia };
}
