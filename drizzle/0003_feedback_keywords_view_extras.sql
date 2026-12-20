CREATE TABLE "product_extras" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"label" varchar(100) NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "products_property_code_uq";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "product_code" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ALTER COLUMN "internal_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "view" varchar(100);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "search_keywords" text;--> statement-breakpoint
ALTER TABLE "product_extras" ADD CONSTRAINT "product_extras_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_extras_product_idx" ON "product_extras" USING btree ("product_id");--> statement-breakpoint
-- Carry the old internal names over as the first search keywords; the admin can edit them afterwards.
UPDATE "properties" SET "search_keywords" = "internal_name" WHERE "search_keywords" IS NULL AND "internal_name" IS NOT NULL AND "internal_name" <> "public_name";
