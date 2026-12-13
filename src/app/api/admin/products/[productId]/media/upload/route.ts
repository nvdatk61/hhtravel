import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/guard";
import { isTrustedAppOrigin } from "@/server/auth/auth";

const allowedContentTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
];
const imageExtensions = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId: rawProductId } = await params;
  const productId = Number.parseInt(rawProductId, 10);
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }

  try {
    const body = (await request.json()) as HandleUploadBody;
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const currentUser = await getCurrentUser();
        if (!currentUser || currentUser.role !== "ADMIN" || !isTrustedAppOrigin(request)) {
          throw new Error("Not authorized to upload media");
        }

        const extension = pathname.split(".").pop()?.toLowerCase() ?? "";
        const validPath = new RegExp(
          `^products/${productId}/[a-f0-9-]{36}-[a-zA-Z0-9._-]{1,120}\\.(?:jpg|jpeg|png|webp|avif|mp4|webm)$`,
          "i",
        ).test(pathname);
        if (!validPath) throw new Error("Invalid upload path");

        const [product] = await db
          .select({ id: products.id })
          .from(products)
          .where(
            and(
              eq(products.id, productId),
              isNull(products.deletedAt),
            ),
          )
          .limit(1);
        if (!product) throw new Error("Product not found");

        return {
          allowedContentTypes,
          maximumSizeInBytes: imageExtensions.has(extension)
            ? 15 * 1024 * 1024
            : 100 * 1024 * 1024,
          tokenPayload: JSON.stringify({ productId, userId: currentUser.id }),
          addRandomSuffix: false,
          allowOverwrite: false,
        };
      },
    });

    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: "Upload request failed" }, { status: 400 });
  }
}
