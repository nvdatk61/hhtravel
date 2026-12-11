CREATE TYPE "public"."media_status" AS ENUM('PENDING', 'READY', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."media_type" AS ENUM('IMAGE', 'VIDEO');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('ADMIN', 'EMPLOYEE');--> statement-breakpoint
CREATE TABLE "accommodation_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "accommodation_types_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "holiday_periods" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "holiday_periods_range" CHECK ("holiday_periods"."end_date" >= "holiday_periods"."start_date")
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer,
	"product_id" integer,
	"media_type" "media_type" NOT NULL,
	"file_url" text NOT NULL,
	"thumbnail_url" text,
	"file_name" varchar(255) NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"size_bytes" bigint NOT NULL,
	"width" integer,
	"height" integer,
	"status" "media_status" DEFAULT 'PENDING' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_cover" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_one_owner" CHECK (("media"."property_id" is null) <> ("media"."product_id" is null)),
	CONSTRAINT "media_size_positive" CHECK ("media"."size_bytes" > 0)
);
--> statement-breakpoint
CREATE TABLE "product_holiday_prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"holiday_id" integer NOT NULL,
	"price" bigint NOT NULL,
	CONSTRAINT "product_holiday_prices_non_negative" CHECK ("product_holiday_prices"."price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "product_prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"weekday_price" bigint NOT NULL,
	"weekend_price" bigint NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_prices_product_id_unique" UNIQUE("product_id"),
	CONSTRAINT "product_prices_non_negative" CHECK ("product_prices"."weekday_price" >= 0 and "product_prices"."weekend_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "product_promotions" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"content" text NOT NULL,
	"amount" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_promotions_amount_non_negative" CHECK ("product_promotions"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "product_surcharges" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"content" text NOT NULL,
	"amount" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_surcharges_amount_non_negative" CHECK ("product_surcharges"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"product_code" varchar(50) NOT NULL,
	"product_name" varchar(150) NOT NULL,
	"public_name" varchar(150) NOT NULL,
	"description" text,
	"max_guests" integer,
	"bedrooms" integer,
	"beds" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" serial PRIMARY KEY NOT NULL,
	"public_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"type_id" integer NOT NULL,
	"internal_name" varchar(150) NOT NULL,
	"public_name" varchar(150) NOT NULL,
	"province" varchar(100) NOT NULL,
	"ward" varchar(100),
	"exact_address" text,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "properties_public_id_unique" UNIQUE("public_id")
);
--> statement-breakpoint
CREATE TABLE "system_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"setting_key" varchar(100) NOT NULL,
	"setting_value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "system_settings_setting_key_unique" UNIQUE("setting_key")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" varchar(50) NOT NULL,
	"password_hash" text NOT NULL,
	"full_name" varchar(100) NOT NULL,
	"role" "user_role" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_holiday_prices" ADD CONSTRAINT "product_holiday_prices_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_holiday_prices" ADD CONSTRAINT "product_holiday_prices_holiday_id_holiday_periods_id_fk" FOREIGN KEY ("holiday_id") REFERENCES "public"."holiday_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_prices" ADD CONSTRAINT "product_prices_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_promotions" ADD CONSTRAINT "product_promotions_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_surcharges" ADD CONSTRAINT "product_surcharges_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_type_id_accommodation_types_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."accommodation_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "media_property_cover_uq" ON "media" USING btree ("property_id") WHERE "media"."is_cover" and "media"."property_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "media_product_cover_uq" ON "media" USING btree ("product_id") WHERE "media"."is_cover" and "media"."product_id" is not null;--> statement-breakpoint
CREATE INDEX "media_property_idx" ON "media" USING btree ("property_id");--> statement-breakpoint
CREATE INDEX "media_product_idx" ON "media" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "product_holiday_prices_uq" ON "product_holiday_prices" USING btree ("product_id","holiday_id");--> statement-breakpoint
CREATE INDEX "product_promotions_product_idx" ON "product_promotions" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "product_surcharges_product_idx" ON "product_surcharges" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "products_property_code_uq" ON "products" USING btree ("property_id","product_code") WHERE "products"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "products_property_active_idx" ON "products" USING btree ("property_id","is_active");--> statement-breakpoint
CREATE INDEX "properties_province_active_idx" ON "properties" USING btree ("province","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "users_single_admin" ON "users" USING btree ("role") WHERE "users"."role" = 'ADMIN';