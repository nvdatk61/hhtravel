import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { Field, ProvinceSelect } from "@/components/form";
import { listPublicProperties } from "@/server/catalog";

export const metadata = {
  title: "Chỗ nghỉ được chọn lọc | HH Travel",
  description: "Khám phá những chốn nghỉ được HH Travel chọn lọc theo điểm đến.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PublicStaysPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawProvince = Array.isArray(params.province) ? params.province[0] : params.province;
  const province = typeof rawProvince === "string" ? rawProvince.trim().slice(0, 100) : "";
  const stays = await listPublicProperties(province || undefined);

  return (
    <main className="destinations page-main">
      <header className="section-wrap page-heading">
        <p className="eyebrow"><span /> Danh mục công khai</p>
        <h1>Những chốn nghỉ <em>đáng nhớ.</em></h1>
        <p className="page-lead">Tìm cơ sở lưu trú theo điểm đến, rồi khám phá không gian và những lựa chọn phù hợp cho hành trình của bạn.</p>
      </header>

      <form method="get" className="section-wrap page-filter">
        <Field label="Tỉnh / thành phố">
          <ProvinceSelect defaultValue={province} allLabel="Tất cả tỉnh / thành phố" />
        </Field>
        <button className="button button-solid" type="submit">Tìm cơ sở</button>
        {province ? <Link href="/stays" className="button button-light">Xóa lọc</Link> : null}
      </form>

      <section className="section-wrap" aria-labelledby="stays-heading">
        <div className="page-count">
          <h2 id="stays-heading">{province ? `Gợi ý tại ${province}` : "Điểm dừng được tuyển chọn"}</h2>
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
            <h3>Chưa có điểm dừng phù hợp</h3>
            <p>Thử một tỉnh hoặc thành phố khác để xem các cơ sở đang hoạt động.</p>
            {province ? <Link href="/stays" className="button button-solid">Xem tất cả cơ sở</Link> : null}
          </div>
        )}
      </section>
    </main>
  );
}
