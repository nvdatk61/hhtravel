import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/icons";

/** The photo card used for properties and rooms on every public page. */
export function ListingCard({
  href,
  mediaId,
  title,
  meta,
  aside,
  index,
  alt,
  placeholder = "Hình ảnh đang được cập nhật",
}: {
  href: string;
  mediaId: number | null | undefined;
  title: string;
  meta: string;
  aside?: string;
  index?: number;
  alt: string;
  placeholder?: string;
}) {
  return (
    <Link className="destination-card" href={href}>
      <div className="destination-image-wrap">
        {mediaId ? (
          <Image src={`/api/public/media/${mediaId}`} alt={alt} fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized className="destination-image" />
        ) : (
          <span className="destination-placeholder">{placeholder}</span>
        )}
        {index === undefined ? null : <span className="destination-number">{String(index + 1).padStart(2, "0")}</span>}
        <span className="destination-arrow" aria-hidden="true"><ArrowUpRightIcon size={18} /></span>
      </div>
      <div className="destination-info">
        <div><h3>{title}</h3><p>{meta}</p></div>
        {aside ? <span aria-hidden="true">{aside}</span> : null}
      </div>
    </Link>
  );
}
