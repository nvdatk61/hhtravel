import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { SearchIcon } from "@/components/icons";
import { listPublicProperties } from "@/server/catalog";

export const metadata = {
  title: "Chỗ nghỉ được chọn lọc | HH Travel",
  description: "Khám phá những chốn nghỉ được HH Travel chọn lọc theo điểm đến.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SUGGESTIONS = ["Sapa", "Tam Đảo", "Đà Lạt", "Phú Quốc", "Sài Gòn"];

export default async function PublicStaysPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = typeof rawQuery === "string" ? rawQuery.trim().slice(0, 100) : "";
  const stays = await listPublicProperties(query || undefined);

  return (
    <main className="destinations page-main">
      <header className="section-wrap page-heading">
        <p className="eyebrow"><span /> Danh mục công khai</p>
        <h1>Những chốn nghỉ <em>đáng nhớ.</em></h1>
        <p className="page-lead">Gõ nơi bạn muốn đến, như Sapa, Tam Đảo hay Sài Gòn, rồi khám phá không gian và những lựa chọn phù hợp cho hành trình của bạn.</p>
      </header>

      <form method="get" role="search" className="section-wrap page-filter">
        <label className="page-search">
          <span>Bạn muốn đi đâu?</span>
          <span className="page-search-box">
            <SearchIcon size={20} />
            <input
              type="search"
              name="q"
              defaultValue={query}
              maxLength={100}
              placeholder="Ví dụ: Sapa, Tam Đảo, Sài Gòn…"
              autoComplete="off"
              enterKeyHint="search"
            />
          </span>
        </label>
        <button className="button button-solid" type="submit">Tìm chỗ nghỉ</button>
        {query ? <Link href="/stays" className="button button-light">Xoá tìm kiếm</Link> : null}
      </form>

      <section className="section-wrap" aria-labelledby="stays-heading">
        <div className="page-count">
          <h2 id="stays-heading">{query ? `Kết quả cho “${query}”` : "Điểm dừng được tuyển chọn"}</h2>
          <p aria-live="polite">{stays.length} cơ sở</p>
        </div>
        {stays.length ? (
          <div className="destination-grid" role="list" aria-label="Cơ sở lưu trú">
            {stays.map((stay, index) => (
              <div role="listitem" key={stay.publicId}>
                <ListingCard
                  href={`/stays/${stay.publicId}`}
                  mediaId={stay.coverMediaId}
                  alt={`${stay.publicName} — ảnh đại diện`}
                  title={stay.publicName}
                  meta={`${stay.typeName} · ${stay.province}${stay.ward ? ` · ${stay.ward}` : ""}`}
                  aside={`${stay.productCount} lựa chọn`}
                  index={index}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="page-empty">
            <h3>{query ? `Chưa có chỗ nghỉ cho “${query}”` : "Chưa có chỗ nghỉ đang mở"}</h3>
            <p>{query ? "Thử một tên gọi khác của điểm đến, hoặc một trong các gợi ý dưới đây." : "Danh sách đang được cập nhật. Hãy quay lại sau."}</p>
            {query ? (
              <ul className="page-suggestions" aria-label="Gợi ý tìm kiếm">
                {SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion}>
                    <Link href={`/stays?q=${encodeURIComponent(suggestion)}`}>{suggestion}</Link>
                  </li>
                ))}
                <li><Link href="/stays">Xem tất cả</Link></li>
              </ul>
            ) : null}
          </div>
        )}
      </section>
    </main>
  );
}
