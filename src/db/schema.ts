import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["ADMIN", "EMPLOYEE"]);
export const mediaType = pgEnum("media_type", ["IMAGE", "VIDEO"]);
export const mediaStatus = pgEnum("media_status", ["PENDING", "READY", "FAILED"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// Money: VND, whole numbers, never negative.
const money = (name: string) => bigint(name, { mode: "number" });

// Better Auth tables (user/session/account/verification). The `user` table is
// extended with `role`, `isActive` and login-lockout columns.
export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(), // full name
    email: text("email").notNull().unique(), // synthetic: <username>@hhtravel.local
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    username: text("username").unique(),
    displayUsername: text("display_username"),
    role: userRole("role").notNull().default("EMPLOYEE"),
    isActive: boolean("is_active").notNull().default(true),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    // Exactly one ADMIN account in the system.
    uniqueIndex("user_single_admin").on(t.role).where(sql`${t.role} = 'ADMIN'`),
  ],
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    ...timestamps,
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps,
});

// Better Auth rate limiter storage (rateLimit.storage = "database").
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const accommodationTypes = pgTable("accommodation_types", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
});

export const properties = pgTable(
  "properties",
  {
    id: serial("id").primaryKey(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    typeId: integer("type_id")
      .notNull()
      .references(() => accommodationTypes.id),
    // Deprecated: replaced by searchKeywords (its values were copied there). Kept so no data is lost.
    internalName: varchar("internal_name", { length: 150 }),
    publicName: varchar("public_name", { length: 150 }).notNull(), // "Tên cơ sở lưu trú", shown to everyone
    // Comma-separated search aliases ("Sài Gòn, Hồ Chí Minh"). Searchable, never shown to customers.
    searchKeywords: text("search_keywords"),
    province: varchar("province", { length: 100 }).notNull(),
    ward: varchar("ward", { length: 100 }),
    exactAddress: text("exact_address"), // Admin only
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("properties_province_active_idx").on(t.province, t.isActive)],
);

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    // Deprecated: no longer entered or shown. Kept so existing codes are not lost.
    productCode: varchar("product_code", { length: 50 }),
    productName: varchar("product_name", { length: 150 }).notNull(), // "Mã phòng/ Số phòng", internal
    publicName: varchar("public_name", { length: 150 }).notNull(), // "Hạng phòng", shown to Customer
    description: text("description"),
    maxGuests: integer("max_guests"),
    // Deprecated: no longer entered or shown.
    bedrooms: integer("bedrooms"),
    beds: integer("beds"),
    view: varchar("view", { length: 100 }), // e.g. "Hướng biển"
    isActive: boolean("is_active").notNull().default(true),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("products_property_active_idx").on(t.propertyId, t.isActive),
  ],
);

export const media = pgTable(
  "media",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id").references(() => properties.id),
    productId: integer("product_id").references(() => products.id),
    mediaType: mediaType("media_type").notNull(),
    fileUrl: text("file_url").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    width: integer("width"),
    height: integer("height"),
    status: mediaStatus("status").notNull().default("PENDING"),
    displayOrder: integer("display_order").notNull().default(0),
    isCover: boolean("is_cover").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // A media row belongs to exactly one owner: a property or a product.
    check("media_one_owner", sql`(${t.propertyId} is null) <> (${t.productId} is null)`),
    check("media_size_positive", sql`${t.sizeBytes} > 0`),
    // At most one cover per owner.
    uniqueIndex("media_property_cover_uq")
      .on(t.propertyId)
      .where(sql`${t.isCover} and ${t.propertyId} is not null`),
    uniqueIndex("media_product_cover_uq")
      .on(t.productId)
      .where(sql`${t.isCover} and ${t.productId} is not null`),
    index("media_property_idx").on(t.propertyId),
    index("media_product_idx").on(t.productId),
  ],
);

export const productPrices = pgTable(
  "product_prices",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .unique()
      .references(() => products.id),
    weekdayPrice: money("weekday_price").notNull(),
    weekendPrice: money("weekend_price").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("product_prices_non_negative", sql`${t.weekdayPrice} >= 0 and ${t.weekendPrice} >= 0`),
  ],
);

export const holidayPeriods = pgTable(
  "holiday_periods",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [check("holiday_periods_range", sql`${t.endDate} >= ${t.startDate}`)],
);

export const productHolidayPrices = pgTable(
  "product_holiday_prices",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    holidayId: integer("holiday_id")
      .notNull()
      .references(() => holidayPeriods.id),
    price: money("price").notNull(),
  },
  (t) => [
    uniqueIndex("product_holiday_prices_uq").on(t.productId, t.holidayId),
    check("product_holiday_prices_non_negative", sql`${t.price} >= 0`),
  ],
);

const adjustment = (table: string) =>
  pgTable(
    table,
    {
      id: serial("id").primaryKey(),
      productId: integer("product_id")
        .notNull()
        .references(() => products.id),
      content: text("content").notNull(),
      amount: money("amount").notNull(),
      ...timestamps,
    },
    (t) => [
      check(`${table}_amount_non_negative`, sql`${t.amount} >= 0`),
      index(`${table}_product_idx`).on(t.productId),
    ],
  );

export const productSurcharges = adjustment("product_surcharges");
export const productPromotions = adjustment("product_promotions");

/** Free-form extra notes per product ("Phát sinh thêm người: …"). Admin and Employee only. */
export const productExtras = pgTable(
  "product_extras",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    label: varchar("label", { length: 100 }).notNull(),
    content: text("content").notNull(),
    ...timestamps,
  },
  (t) => [index("product_extras_product_idx").on(t.productId)],
);

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: jsonb("setting_value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
