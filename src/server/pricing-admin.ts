import "server-only";

import { and, asc, eq, inArray, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import type { PublicContact } from "@/lib/contact";
import { db } from "@/db";
import {
  holidayPeriods,
  productExtras,
  productHolidayPrices,
  productPromotions,
  productSurcharges,
  products,
  systemSettings,
} from "@/db/schema";
import { moneyField } from "@/lib/validation";
import { DEFAULT_WEEKEND_DAYS, parseDate, periodsOverlap } from "@/lib/pricing";
import { requireRole } from "@/server/auth/guard";

const dateString = z
  .string()
  .refine((value) => parseDate(value) !== null, "Ngày không hợp lệ");
const money = moneyField;

export const holidayInputSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    startDate: dateString,
    endDate: dateString,
  })
  .refine((v) => v.endDate >= v.startDate, {
    message: "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu",
    path: ["endDate"],
  });

export const adjustmentInputSchema = z.object({
  content: z.string().trim().min(2).max(500),
  amount: money,
});

export const holidayPriceInputSchema = z.object({ price: money });

/** "Other" rows: a short label and free text, no amount ("Phát sinh thêm người" → "Từ người thứ 3…"). */
export const extraInputSchema = z.object({
  label: z.string().trim().min(1, "Vui lòng nhập tên mục").max(100, "Tên mục tối đa 100 ký tự"),
  content: z.string().trim().min(1, "Vui lòng nhập nội dung").max(1000, "Nội dung tối đa 1000 ký tự"),
});

export const settingsInputSchema = z.object({
  weekendDays: z
    .array(z.coerce.number().int().min(0).max(6))
    .min(1, "Chọn ít nhất một ngày cuối tuần")
    .max(7),
  hotline: z.string().trim().max(30).optional().or(z.literal("")),
  zalo: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^[\d\s+().-]{8,20}$/.test(v), "Số Zalo chỉ gồm chữ số")
    .optional(),
  email: z
    .string()
    .trim()
    .max(150)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Email không hợp lệ")
    .optional(),
  facebookUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || /^https:\/\//i.test(v), "Liên kết phải bắt đầu bằng https://")
    .optional(),
  address: z.string().trim().max(300).optional(),
  hours: z.string().trim().max(100).optional(),
});

export type HolidayInput = z.infer<typeof holidayInputSchema>;

// ---- settings -------------------------------------------------------------

async function readSetting<T>(key: string): Promise<T | undefined> {
  const [row] = await db
    .select({ value: systemSettings.settingValue })
    .from(systemSettings)
    .where(eq(systemSettings.settingKey, key))
    .limit(1);
  return row?.value as T | undefined;
}

/** Not role-gated: the weekend rule is not sensitive and is needed to compute prices. */
export async function getWeekendDays(): Promise<number[]> {
  const value = await readSetting<unknown>("weekend_days");
  const parsed = z.array(z.number().int().min(0).max(6)).min(1).safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_WEEKEND_DAYS;
}

/** Contact details shown on the public site. Not role-gated; contains no secrets. */
export async function getPublicContact(): Promise<PublicContact> {
  const [hotline, zalo, email, facebookUrl, address, hours] = await Promise.all(
    CONTACT_KEYS.map((key) => readSetting<string>(key)),
  );
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  return {
    hotline: text(hotline),
    zalo: text(zalo),
    email: text(email),
    facebookUrl: /^https:\/\//i.test(text(facebookUrl)) ? text(facebookUrl) : "",
    address: text(address),
    hours: text(hours),
  };
}

const CONTACT_KEYS = ["hotline", "zalo", "email", "facebook_url", "address", "hours"] as const;

export async function getAdminSettings() {
  await requireRole("ADMIN");
  const [weekendDays, contact] = await Promise.all([getWeekendDays(), getPublicContact()]);
  return { weekendDays, ...contact };
}

async function writeSetting(key: string, value: unknown) {
  await db
    .insert(systemSettings)
    .values({ settingKey: key, settingValue: value })
    .onConflictDoUpdate({
      target: systemSettings.settingKey,
      set: { settingValue: value, updatedAt: new Date() },
    });
}

export async function updateSettings(input: z.infer<typeof settingsInputSchema>) {
  await requireRole("ADMIN");
  await writeSetting("weekend_days", [...new Set(input.weekendDays)].sort());
  await Promise.all([
    writeSetting("hotline", input.hotline ?? ""),
    writeSetting("zalo", input.zalo ?? ""),
    writeSetting("email", input.email ?? ""),
    writeSetting("facebook_url", input.facebookUrl ?? ""),
    writeSetting("address", input.address ?? ""),
    writeSetting("hours", input.hours ?? ""),
  ]);
}

// ---- holiday periods ------------------------------------------------------

export async function listHolidays() {
  await requireRole("ADMIN");
  return db.select().from(holidayPeriods).orderBy(asc(holidayPeriods.startDate));
}

async function assertNoOverlap(
  period: { startDate: string; endDate: string },
  excludeId?: number,
) {
  const active = await db
    .select()
    .from(holidayPeriods)
    .where(
      excludeId === undefined
        ? eq(holidayPeriods.isActive, true)
        : and(eq(holidayPeriods.isActive, true), ne(holidayPeriods.id, excludeId)),
    );
  if (active.some((other) => periodsOverlap(period, other))) throw new Error("HOLIDAY_OVERLAP");
}

export async function createHoliday(input: HolidayInput) {
  await requireRole("ADMIN");
  await assertNoOverlap(input);
  await db.insert(holidayPeriods).values(input);
}

export async function updateHoliday(id: number, input: HolidayInput) {
  await requireRole("ADMIN");
  const [current] = await db.select().from(holidayPeriods).where(eq(holidayPeriods.id, id));
  if (!current) throw new Error("HOLIDAY_NOT_FOUND");
  if (current.isActive) await assertNoOverlap(input, id);
  await db.update(holidayPeriods).set(input).where(eq(holidayPeriods.id, id));
}

export async function setHolidayActive(id: number, isActive: boolean) {
  await requireRole("ADMIN");
  const [current] = await db.select().from(holidayPeriods).where(eq(holidayPeriods.id, id));
  if (!current) throw new Error("HOLIDAY_NOT_FOUND");
  if (isActive) await assertNoOverlap(current, id);
  await db.update(holidayPeriods).set({ isActive }).where(eq(holidayPeriods.id, id));
}

// ---- per-product holiday prices, surcharges, promotions -------------------

async function assertProduct(propertyId: number, productId: number) {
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
}

export async function getProductAdjustments(productIds: number[]) {
  await requireRole("ADMIN");
  if (productIds.length === 0) return { holidayPrices: [], surcharges: [], promotions: [], extras: [] };
  const [holidayPrices, surcharges, promotions, extras] = await Promise.all([
    db.select().from(productHolidayPrices).where(inArray(productHolidayPrices.productId, productIds)),
    db
      .select()
      .from(productSurcharges)
      .where(inArray(productSurcharges.productId, productIds))
      .orderBy(asc(productSurcharges.id)),
    db
      .select()
      .from(productPromotions)
      .where(inArray(productPromotions.productId, productIds))
      .orderBy(asc(productPromotions.id)),
    db
      .select()
      .from(productExtras)
      .where(inArray(productExtras.productId, productIds))
      .orderBy(asc(productExtras.id)),
  ]);
  return { holidayPrices, surcharges, promotions, extras };
}

export async function setProductHolidayPrice(
  propertyId: number,
  productId: number,
  holidayId: number,
  price: number | null,
) {
  await requireRole("ADMIN");
  await assertProduct(propertyId, productId);
  if (price === null) {
    await db
      .delete(productHolidayPrices)
      .where(
        and(
          eq(productHolidayPrices.productId, productId),
          eq(productHolidayPrices.holidayId, holidayId),
        ),
      );
    return;
  }
  await db
    .insert(productHolidayPrices)
    .values({ productId, holidayId, price })
    .onConflictDoUpdate({
      target: [productHolidayPrices.productId, productHolidayPrices.holidayId],
      set: { price },
    });
}

type AdjustmentKind = "surcharge" | "promotion";
const adjustmentTable = (kind: AdjustmentKind) =>
  kind === "surcharge" ? productSurcharges : productPromotions;

export async function addAdjustment(
  kind: AdjustmentKind,
  propertyId: number,
  productId: number,
  input: z.infer<typeof adjustmentInputSchema>,
) {
  await requireRole("ADMIN");
  await assertProduct(propertyId, productId);
  await db.insert(adjustmentTable(kind)).values({ productId, ...input });
}

export async function deleteAdjustment(
  kind: AdjustmentKind,
  propertyId: number,
  productId: number,
  id: number,
) {
  await requireRole("ADMIN");
  await assertProduct(propertyId, productId);
  const table = adjustmentTable(kind);
  await db.delete(table).where(and(eq(table.id, id), eq(table.productId, productId)));
}

export async function addExtra(
  propertyId: number,
  productId: number,
  input: z.infer<typeof extraInputSchema>,
) {
  await requireRole("ADMIN");
  await assertProduct(propertyId, productId);
  await db.insert(productExtras).values({ productId, ...input });
}

export async function deleteExtra(propertyId: number, productId: number, id: number) {
  await requireRole("ADMIN");
  await assertProduct(propertyId, productId);
  await db
    .delete(productExtras)
    .where(and(eq(productExtras.id, id), eq(productExtras.productId, productId)));
}
