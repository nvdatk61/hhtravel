import Image from "next/image";

type ProductMedia = {
  id: number;
  fileUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  fileName: string;
};

export function ProductMediaGallery({ items }: { items: ProductMedia[] }) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Ảnh và video chỗ nghỉ" className="grid gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-card">
            {item.mediaType === "IMAGE" ? (
              <Image
                src={item.fileUrl}
                alt={item.fileName}
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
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
          </li>
        ))}
      </ul>
    </section>
  );
}
