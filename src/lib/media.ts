// Shared media rules (client and server). SRS: images, MP4/MOV video up to 500 MB.
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

export const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
};

export const ALLOWED_MEDIA_TYPES = Object.keys(EXTENSION_BY_TYPE);
export const ALLOWED_EXTENSIONS = [...new Set(Object.values(EXTENSION_BY_TYPE))];
export const IMAGE_EXTENSIONS = new Set(["jpg", "png", "webp", "avif"]);

export function maxBytesFor(contentType: string) {
  return contentType.startsWith("image/") ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
}

/** Path chosen by the client: products/<productId>/<uuid>.<ext> */
export function productMediaPathPattern(productId: number) {
  return new RegExp(
    `^products/${productId}/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\\.(?:${ALLOWED_EXTENSIONS.join("|")})$`,
    "i",
  );
}
