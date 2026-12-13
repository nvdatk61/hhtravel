"use client";

import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  addProductMediaAction,
  deleteProductMediaAction,
  setProductMediaCoverAction,
} from "./actions";

type ProductMedia = {
  id: number;
  fileUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  fileName: string;
  isCover: boolean;
  displayOrder: number;
};

const acceptedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
]);
const maxImageSize = 15 * 1024 * 1024;
const maxVideoSize = 100 * 1024 * 1024;
const extensionByType: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function ProductMediaManager({
  propertyId,
  productId,
  items,
}: {
  propertyId: number;
  productId: number;
  items: ProductMedia[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setPending(true);
    setFeedback({});

    try {
      for (const file of Array.from(files)) {
        const isImage = file.type.startsWith("image/");
        const allowedSize = isImage ? maxImageSize : maxVideoSize;
        if (!acceptedTypes.has(file.type) || file.size < 1 || file.size > allowedSize) {
          throw new Error(
            isImage
              ? "Ảnh cần là JPEG, PNG, WebP hoặc AVIF và không quá 15 MB."
              : "Video cần là MP4 hoặc WebM và không quá 100 MB.",
          );
        }

        const safeName = file.name
          .normalize("NFKD")
          .replace(/\p{M}/gu, "")
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .replace(/\.[^.]*$/, "")
          .slice(-80);
        const pathname = `products/${productId}/${crypto.randomUUID()}-${safeName || "media"}.${extensionByType[file.type]}`;
        const blob = await upload(pathname, file, {
          access: "public",
          contentType: file.type,
          handleUploadUrl: `/api/admin/products/${productId}/media/upload`,
          multipart: file.size > 5 * 1024 * 1024,
        });
        const result = await addProductMediaAction(
          propertyId,
          productId,
          blob.pathname,
          file.name,
        );
        if (result.error) throw new Error(result.error);
      }

      setFeedback({ success: "Đã tải tệp lên và lưu vào sản phẩm." });
      router.refresh();
    } catch (error) {
      setFeedback({
        error: error instanceof Error ? error.message : "Tải tệp thất bại. Hãy thử lại.",
      });
    } finally {
      setPending(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function setCover(mediaId: number) {
    setPending(true);
    setFeedback({});
    const result = await setProductMediaCoverAction(propertyId, productId, mediaId);
    setFeedback(result);
    setPending(false);
    if (result.success) router.refresh();
  }

  async function removeMedia(mediaId: number) {
    setPending(true);
    setFeedback({});
    const result = await deleteProductMediaAction(propertyId, productId, mediaId);
    setFeedback(result);
    setPending(false);
    if (result.success) router.refresh();
  }

  return (
    <section className="grid gap-3 border-t border-border/40 pt-4" aria-label="Ảnh và video sản phẩm">
      <div>
        <h4 className="font-semibold">Ảnh và video</h4>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Ảnh tối đa 15 MB; video MP4 hoặc WebM tối đa 100 MB. Tệp được lưu ở Blob.
        </p>
      </div>

      {items.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="min-w-0 overflow-hidden rounded-lg border border-border/50 bg-background">
              <div className="relative aspect-video bg-muted/20">
                {item.mediaType === "IMAGE" ? (
                  <Image
                    src={item.fileUrl}
                    alt={item.fileName}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <video
                    src={item.fileUrl}
                    controls
                    preload="metadata"
                    className="size-full object-cover"
                    aria-label={item.fileName}
                  />
                )}
                {item.isCover ? (
                  <span className="absolute left-2 top-2 rounded-md bg-background/90 px-2 py-1 text-xs font-medium text-foreground">
                    Ảnh đại diện
                  </span>
                ) : null}
              </div>
              <div className="grid gap-2 p-2">
                <p className="truncate text-xs text-muted-foreground" title={item.fileName}>{item.fileName}</p>
                <div className="flex flex-wrap gap-2">
                  {!item.isCover ? (
                    <button
                      className="min-h-9 rounded-md border border-border/60 px-2 text-xs font-medium hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                      disabled={pending}
                      onClick={() => void setCover(item.id)}
                      type="button"
                    >
                      Chọn ảnh đại diện
                    </button>
                  ) : null}
                  <button
                    className="min-h-9 rounded-md px-2 text-xs font-medium text-destructive underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                    disabled={pending}
                    onClick={() => void removeMedia(item.id)}
                    type="button"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed border-border/60 px-3 py-4 text-sm text-muted-foreground">
          Sản phẩm chưa có ảnh hoặc video.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
          multiple
          disabled={pending}
          onChange={(event) => void handleFiles(event.currentTarget.files)}
          aria-label="Chọn ảnh hoặc video sản phẩm"
        />
        <button
          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border/60 px-3 text-sm font-medium hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          {pending ? "Đang tải lên…" : "Thêm ảnh hoặc video"}
        </button>
        {feedback.error ? <p className="text-sm text-destructive" role="alert">{feedback.error}</p> : null}
        {feedback.success ? <p className="text-sm text-muted-foreground" role="status">{feedback.success}</p> : null}
      </div>
    </section>
  );
}
