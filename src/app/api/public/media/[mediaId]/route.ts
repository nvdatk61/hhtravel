import { and, eq, isNotNull, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ALLOWED_MEDIA_TYPES } from "@/lib/media";
import { streamPrivateBlob } from "@/server/media-stream";
import { media, products, properties } from "@/db/schema";


export async function GET(
  request: Request,
  { params }: { params: Promise<{ mediaId: string }> },
) {
  const { mediaId: rawMediaId } = await params;
  const mediaId = Number.parseInt(rawMediaId, 10);
  if (!Number.isSafeInteger(mediaId) || mediaId <= 0) {
    return new NextResponse(null, { status: 404 });
  }

  const [asset] = await db
    .select({ fileUrl: media.fileUrl, mimeType: media.mimeType })
    .from(media)
    .leftJoin(products, eq(media.productId, products.id))
    .innerJoin(
      properties,
      or(eq(media.propertyId, properties.id), eq(products.propertyId, properties.id))!,
    )
    .where(
      and(
        eq(media.id, mediaId),
        eq(media.status, "READY"),
        eq(properties.isActive, true),
        isNull(properties.deletedAt),
        or(
          and(isNotNull(media.propertyId), isNull(media.productId)),
          and(
            isNotNull(media.productId),
            isNull(media.propertyId),
            eq(products.isActive, true),
            isNull(products.deletedAt),
          ),
        ),
      ),
    )
    .limit(1);

  if (!asset || !ALLOWED_MEDIA_TYPES.includes(asset.mimeType)) {
    return new NextResponse(null, { status: 404 });
  }

  return streamPrivateBlob(request, asset, "public, max-age=300, s-maxage=300");
}
