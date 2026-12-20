"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";

type ProductMedia = {
  id: number;
  mediaType: "IMAGE" | "VIDEO";
};

/**
 * Photo and video grid. Each tile opens a full-screen viewer (native modal <dialog>):
 * Escape closes it, arrow keys and the side buttons move between items.
 */
export function ProductMediaGallery({ items, title }: { items: ProductMedia[]; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);

  const open = (index: number) => {
    setCurrent(index);
    dialogRef.current?.showModal();
  };
  const step = useCallback(
    (delta: number) => setCurrent((index) => (index === null ? index : (index + delta + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setCurrent(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  if (items.length === 0) return null;
  const item = current === null ? null : items[current];
  const label = (index: number) => `${title} — ${items[index].mediaType === "IMAGE" ? "hình" : "video"} ${index + 1}`;

  return (
    <section aria-label={`Ảnh và video của ${title}`} className="grid gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((media, index) => (
          <li key={media.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-muted/10">
            <button
              type="button"
              onClick={() => open(index)}
              aria-label={`Xem lớn: ${label(index)}`}
              className="group block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              {media.mediaType === "IMAGE" ? (
                <Image
                  src={`/api/public/media/${media.id}`}
                  alt={label(index)}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  unoptimized
                  className="object-cover transition-opacity duration-200 group-hover:opacity-90"
                />
              ) : (
                <>
                  <video src={`/api/public/media/${media.id}#t=0.1`} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden="true" />
                  <span className="absolute inset-0 grid place-items-center bg-foreground/25">
                    <span className="grid size-12 place-items-center rounded-full bg-background/90 text-foreground">
                      <ChevronRightIcon size={22} />
                    </span>
                  </span>
                </>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={item && current !== null ? label(current) : `Ảnh của ${title}`}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        {item && current !== null ? (
          <div className="relative grid h-full place-items-center p-4 sm:p-12">
            {item.mediaType === "IMAGE" ? (
              <Image
                src={`/api/public/media/${item.id}`}
                alt={label(current)}
                width={1600}
                height={1200}
                unoptimized
                className="max-h-full w-auto max-w-full object-contain"
              />
            ) : (
              <video key={item.id} src={`/api/public/media/${item.id}`} controls autoPlay playsInline className="max-h-full max-w-full" aria-label={label(current)} />
            )}
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white" aria-live="polite">
              {current + 1} / {items.length}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Đóng"
              className="absolute right-3 top-3 grid size-12 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <CloseIcon size={22} />
            </button>
            {items.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Ảnh trước"
                  className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronLeftIcon size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Ảnh sau"
                  className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronRightIcon size={24} />
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
