import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/guard";
import { isTrustedAppOrigin } from "@/server/auth/auth";
import {
  ALLOWED_MEDIA_TYPES,
  IMAGE_EXTENSIONS,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  productMediaPathPattern,
} from "@/lib/media";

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
        const validPath = productMediaPathPattern(productId).test(pathname);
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
          allowedContentTypes: ALLOWED_MEDIA_TYPES,
          maximumSizeInBytes: IMAGE_EXTENSIONS.has(extension)
            ? MAX_IMAGE_BYTES
            : MAX_VIDEO_BYTES,
          tokenPayload: JSON.stringify({ productId, userId: currentUser.id }),
          addRandomSuffix: false,
          allowOverwrite: false,
        };
      },
    });

    return NextResponse.json(response);
  } catch (e) {
    // The response to the client stays generic (it must not reveal why an upload was refused,
    // e.g. distinguishing "not authorized" from "product not found"), but logging the real
    // cause here keeps a genuine client-validation bug from looking identical to an auth failure.
    console.error(`media upload failed for product ${productId}:`, e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Upload request failed" }, { status: 400 });
  }
}
