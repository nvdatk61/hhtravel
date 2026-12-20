"use client";

import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ALLOWED_MEDIA_TYPES, EXTENSION_BY_TYPE, maxBytesFor } from "@/lib/media";
import { ConfirmButton, secondaryButtonClass } from "@/components/form";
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
        const allowedSize = maxBytesFor(file.type);
        if (!ALLOWED_MEDIA_TYPES.includes(file.type) || file.size < 1 || file.size > allowedSize) {
          throw new Error(
            isImage
              ? "Ảnh cần là JPEG, PNG, WebP hoặc AVIF và không quá 15 MB."
              : "Video cần là MP4 hoặc MOV và không quá 500 MB.",
          );
        }

        const pathname = `products/${productId}/${crypto.randomUUID()}.${EXTENSION_BY_TYPE[file.type]}`;
        const blob = await upload(pathname, file, {
          access: "private",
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
    <section className="grid gap-3" aria-label="Ảnh và video sản phẩm">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Ảnh JPEG, PNG, WebP hoặc AVIF tối đa 15 MB; video MP4 hoặc MOV tối đa 500 MB.
      </p>

      {items.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="min-w-0 overflow-hidden rounded-lg border border-border/50 bg-background">
              <div className="relative aspect-video bg-muted/20">
                {item.mediaType === "IMAGE" ? (
                  <Image
                    src={`/api/admin/media/${item.id}`}
                    alt={item.fileName}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <video
                    src={`/api/admin/media/${item.id}`}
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
                      className="min-h-10 rounded-md border border-border/70 px-2 text-xs font-medium transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                      disabled={pending}
                      onClick={() => void setCover(item.id)}
                      type="button"
                    >
                      Chọn ảnh đại diện
                    </button>
                  ) : null}
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void removeMedia(item.id);
                    }}
                  >
                    <ConfirmButton
                      title="Xoá tệp này?"
                      message={`“${item.fileName}” sẽ bị xoá vĩnh viễn khỏi kho lưu trữ và không thể khôi phục.`}
                      className="inline-flex min-h-10 items-center rounded-md px-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                    >
                      Xoá
                    </ConfirmButton>
                  </form>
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
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/quicktime"
          multiple
          disabled={pending}
          onChange={(event) => void handleFiles(event.currentTarget.files)}
          aria-label="Chọn ảnh hoặc video sản phẩm"
        />
        <button
          className={secondaryButtonClass}
          disabled={pending}
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          {pending ? "Đang tải lên…" : "Thêm ảnh hoặc video"}
        </button>
        {feedback.error ? <p className="text-sm text-destructive" role="alert">{feedback.error}</p> : null}
        {feedback.success ? <p className="text-sm text-primary" role="status">{feedback.success}</p> : null}
      </div>
    </section>
  );
}
