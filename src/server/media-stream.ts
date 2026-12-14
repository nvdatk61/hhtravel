import "server-only";

import { get } from "@vercel/blob";
import { NextResponse } from "next/server";

const singleByteRange = /^bytes=(?:\d+-\d*|-\d+)$/;

/**
 * Streams a file from the private Blob store. The store is private, so files are only
 * reachable through routes that authorize the request first; the store token never
 * leaves the server. Supports a single byte range so videos can seek.
 */
export async function streamPrivateBlob(
  request: Request,
  file: { fileUrl: string; mimeType: string },
  cacheControl: string,
): Promise<NextResponse> {
  let source: URL;
  try {
    source = new URL(file.fileUrl);
  } catch {
    return new NextResponse(null, { status: 404 });
  }
  const validHost = source.hostname.endsWith(".private.blob.vercel-storage.com");
  if (source.protocol !== "https:" || source.port || !validHost) {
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
    const result = await get(file.fileUrl, {
      access: "private",
      headers: range ? { Range: range } : undefined,
    });
    if (!result || result.statusCode !== 200) return new NextResponse(null, { status: 404 });

    const headers = new Headers({
      "Content-Type": file.mimeType,
      "Content-Disposition": "inline",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
      "Accept-Ranges": "bytes",
    });
    const contentLength = result.headers.get("content-length");
    const contentRange = result.headers.get("content-range");
    if (contentLength) headers.set("Content-Length", contentLength);
    if (contentRange) headers.set("Content-Range", contentRange);

    return new NextResponse(result.stream, { status: contentRange ? 206 : 200, headers });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
