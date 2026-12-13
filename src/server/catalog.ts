import "server-only";

import { and, asc, count, desc, eq, gte, ilike, inArray, isNull, lte, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  accommodationTypes,
  media,
  productPrices,
  products,
  properties,
  user,
} from "@/db/schema";
import { requireRole } from "@/server/auth/guard";

const optionalInteger = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
);
const optionalGuestCount = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(1).max(100).optional(),
);

export const propertyInputSchema = z.object({
  typeId: z.coerce.number().int().positive(),
  internalName: z.string().trim().min(2).max(150),
  publicName: z.string().trim().min(2).max(150),
  province: z.string().trim().min(2).max(100),
  ward: z.string().trim().max(100).optional().or(z.literal("")),
  exactAddress: z.string().trim().max(1000).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
});

export const productInputSchema = z.object({
  productCode: z.string().trim().min(1).max(50),
  productName: z.string().trim().min(2).max(150),
  publicName: z.string().trim().min(2).max(150),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  maxGuests: optionalGuestCount,
  bedrooms: optionalInteger.refine((value) => value === undefined || value <= 100),
  beds: optionalInteger.refine((value) => value === undefined || value <= 200),
  weekdayPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  weekendPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
});

export const productDetailsInputSchema = productInputSchema.omit({
  weekdayPrice: true,
  weekendPrice: true,
});

export const productPriceInputSchema = z.object({
  weekdayPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  weekendPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
});

export const employeeFilterSchema = z.object({
  q: z.string().trim().max(100).optional(),
  province: z.string().trim().max(100).optional(),
  minPrice: optionalInteger,
  maxPrice: optionalInteger,
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductDetailsInput = z.infer<typeof productDetailsInputSchema>;
export type EmployeeFilters = z.infer<typeof employeeFilterSchema>;
export type ProductPriceInput = z.infer<typeof productPriceInputSchema>;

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
      internalName: properties.internalName,
      publicName: properties.publicName,
      province: properties.province,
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
    .orderBy(asc(properties.internalName));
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
        internalName: properties.internalName,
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
      internalName: properties.internalName,
      publicName: properties.publicName,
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
      productCode: products.productCode,
      productName: products.productName,
      publicName: products.publicName,
      description: products.description,
      maxGuests: products.maxGuests,
      bedrooms: products.bedrooms,
      beds: products.beds,
      isActive: products.isActive,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
    .where(and(eq(products.propertyId, propertyId), isNull(products.deletedAt)))
    .orderBy(asc(products.productCode));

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
      internalName: input.internalName,
      publicName: input.publicName,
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
      internalName: input.internalName,
      publicName: input.publicName,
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
        productCode: input.productCode,
        productName: input.productName,
        publicName: input.publicName,
        description: input.description || null,
        maxGuests: Number.isInteger(input.maxGuests) ? input.maxGuests : null,
        bedrooms: Number.isInteger(input.bedrooms) ? input.bedrooms : null,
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
      productCode: input.productCode,
      productName: input.productName,
      publicName: input.publicName,
      description: input.description || null,
      maxGuests: input.maxGuests ?? null,
      bedrooms: input.bedrooms ?? null,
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

export async function listEmployeeCatalog(filters: EmployeeFilters) {
  await requireRole("ADMIN", "EMPLOYEE");
  const conditions = [
    eq(properties.isActive, true),
    isNull(properties.deletedAt),
    eq(products.isActive, true),
    isNull(products.deletedAt),
  ];

  if (filters.province) conditions.push(ilike(properties.province, `%${filters.province}%`));
  if (filters.q) {
    const searchPattern = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(properties.internalName, searchPattern),
        ilike(properties.publicName, searchPattern),
        ilike(products.productName, searchPattern),
        ilike(products.publicName, searchPattern),
        ilike(products.productCode, searchPattern),
      )!,
    );
  }
  if (filters.minPrice !== undefined) conditions.push(gte(productPrices.weekdayPrice, filters.minPrice));
  if (filters.maxPrice !== undefined) conditions.push(lte(productPrices.weekdayPrice, filters.maxPrice));

  return db
    .select({
      propertyId: properties.id,
      propertyName: properties.internalName,
      publicPropertyName: properties.publicName,
      province: properties.province,
      ward: properties.ward,
      exactAddress: properties.exactAddress,
      propertyActive: properties.isActive,
      productId: products.id,
      productCode: products.productCode,
      productName: products.productName,
      publicProductName: products.publicName,
      maxGuests: products.maxGuests,
      bedrooms: products.bedrooms,
      beds: products.beds,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .innerJoin(properties, eq(products.propertyId, properties.id))
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
    .where(and(...conditions))
    .orderBy(asc(properties.internalName), asc(products.productCode));
}

export async function listPublicProperties(province?: string) {
  const conditions = [eq(properties.isActive, true), isNull(properties.deletedAt)];
  if (province) conditions.push(ilike(properties.province, `%${province}%`));
  return db
    .select({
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
      description: products.description,
      maxGuests: products.maxGuests,
      bedrooms: products.bedrooms,
      beds: products.beds,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
    .where(
      and(
        eq(products.propertyId, property.id),
        eq(products.isActive, true),
        isNull(products.deletedAt),
      ),
    )
    .orderBy(asc(products.publicName));

  return { property, products: availableProducts };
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
      description: products.description,
      maxGuests: products.maxGuests,
      bedrooms: products.bedrooms,
      beds: products.beds,
      weekdayPrice: productPrices.weekdayPrice,
      weekendPrice: productPrices.weekendPrice,
    })
    .from(products)
    .innerJoin(properties, eq(products.propertyId, properties.id))
    .leftJoin(productPrices, eq(productPrices.productId, products.id))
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
      fileUrl: media.fileUrl,
      mediaType: media.mediaType,
      fileName: media.fileName,
      isCover: media.isCover,
      displayOrder: media.displayOrder,
    })
    .from(media)
    .where(and(eq(media.productId, result.id), eq(media.status, "READY")))
    .orderBy(desc(media.isCover), asc(media.displayOrder), asc(media.createdAt));
  return { ...result, media: productMedia };
}
