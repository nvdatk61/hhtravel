import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { media } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/guard";
import { streamPrivateBlob } from "@/server/media-stream";

/** Admin preview of any uploaded file, including hidden or unpublished items. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ mediaId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  if (user.role !== "ADMIN") return new NextResponse(null, { status: 403 });

  const { mediaId: rawMediaId } = await params;
  const mediaId = Number.parseInt(rawMediaId, 10);
  if (!Number.isSafeInteger(mediaId) || mediaId <= 0) {
    return new NextResponse(null, { status: 404 });
  }
  const [asset] = await db
    .select({ fileUrl: media.fileUrl, mimeType: media.mimeType })
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1);
  if (!asset) return new NextResponse(null, { status: 404 });

  return streamPrivateBlob(request, asset, "private, no-store");
}
