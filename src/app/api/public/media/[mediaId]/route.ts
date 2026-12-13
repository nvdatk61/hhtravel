import { and, eq, isNotNull, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { media, products, properties } from "@/db/schema";

const supportedMediaTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
]);
const singleByteRange = /^bytes=(?:\d+-\d*|-\d+)$/;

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

  if (!asset || !supportedMediaTypes.has(asset.mimeType)) {
    return new NextResponse(null, { status: 404 });
  }

  let source: URL;
  try {
    source = new URL(asset.fileUrl);
  } catch {
    return new NextResponse(null, { status: 404 });
  }
  const validBlobHost =
    source.hostname === "public.blob.vercel-storage.com" ||
    source.hostname.endsWith(".public.blob.vercel-storage.com");
  if (source.protocol !== "https:" || source.port || !validBlobHost) {
    return new NextResponse(null, { status: 404 });
  }

  const range = request.headers.get("range");
  if (range && !singleByteRange.test(range)) {
    return new NextResponse(null, {
      status: 416,
      headers: { "Content-Range": "bytes */*", "Cache-Control": "private, no-store" },
    });
  }

  try {
    const upstream = await fetch(source, {
      cache: "no-store",
      headers: range ? { Range: range } : undefined,
    });
    if (!upstream.ok || !upstream.body) {
      return new NextResponse(null, { status: upstream.status === 404 ? 404 : 502 });
    }

    const headers = new Headers({
      "Content-Type": asset.mimeType,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Accept-Ranges": "bytes",
    });
    const contentLength = upstream.headers.get("content-length");
    const contentRange = upstream.headers.get("content-range");
    if (contentLength) headers.set("Content-Length", contentLength);
    if (contentRange) headers.set("Content-Range", contentRange);

    return new NextResponse(upstream.body, { status: upstream.status, headers });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
