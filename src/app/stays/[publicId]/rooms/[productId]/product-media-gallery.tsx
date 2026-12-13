import Image from "next/image";

type ProductMedia = {
  id: number;
  mediaType: "IMAGE" | "VIDEO";
};

export function ProductMediaGallery({ items, title }: { items: ProductMedia[]; title: string }) {
  if (items.length === 0) return null;

  return (
    <section aria-label={`Ảnh và video của ${title}`} className="grid gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-muted/10">
            {item.mediaType === "IMAGE" ? (
              <Image
                src={`/api/public/media/${item.id}`}
                alt={`${title} — hình ${index + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
                unoptimized
                className="object-cover"
              />
            ) : (
              <video
                src={`/api/public/media/${item.id}`}
                controls
                preload="metadata"
                className="size-full object-cover"
                aria-label={`${title} — video ${index + 1}`}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
