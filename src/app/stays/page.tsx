import Image from "next/image";
import Link from "next/link";
import { ContactCta } from "@/app/contact-cta";
import { SiteFooter } from "@/app/site-footer";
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
    <main className="mx-auto grid min-h-screen max-w-6xl content-start gap-8 px-5 py-8 sm:px-8 sm:py-12">
      <header className="grid gap-5 border-b border-border/50 pb-7 sm:pb-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="wordmark text-foreground" aria-label="HH Travel, về trang chủ">
            <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
          </Link>
          <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">Trang chủ</Link>
        </div>
        <div className="grid gap-3 pt-3">
          <p className="eyebrow"><span /> Danh mục công khai</p>
          <h1 className="max-w-3xl font-serif text-4xl leading-none tracking-tight text-balance sm:text-6xl">Những chốn nghỉ <em className="text-primary">đáng nhớ.</em></h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Tìm cơ sở lưu trú theo điểm đến, rồi khám phá không gian và những lựa chọn phù hợp cho hành trình của bạn.</p>
        </div>
      </header>

      <form method="get" className="grid gap-3 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end sm:p-5">
        <label className="grid gap-2 text-sm font-medium" htmlFor="province">Tỉnh / thành phố
          <input id="province" className="min-h-12 rounded-md border border-input bg-background px-3 text-base font-normal outline-none transition focus-visible:ring-2 focus-visible:ring-ring" name="province" defaultValue={province} maxLength={100} placeholder="Ví dụ: Đà Nẵng" />
        </label>
        <button className="min-h-12 rounded-md bg-primary px-5 font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" type="submit">Tìm cơ sở</button>
        {province ? <Link href="/stays" className="inline-flex min-h-12 items-center justify-center rounded-md border border-border px-5 text-sm font-medium hover:bg-muted/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Xóa lọc</Link> : null}
      </form>

      <section className="grid gap-5" aria-labelledby="stays-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">HH Travel · Việt Nam</p>
            <h2 id="stays-heading" className="mt-1 font-serif text-2xl sm:text-3xl">{province ? `Gợi ý tại ${province}` : "Điểm dừng được tuyển chọn"}</h2>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{stays.length} {stays.length === 1 ? "cơ sở" : "cơ sở"}</p>
        </div>

        {stays.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Cơ sở lưu trú">
            {stays.map((stay) => (
              <li key={stay.publicId} className="min-w-0">
                <article className="group h-full overflow-hidden rounded-xl border border-border/60 bg-card transition hover:border-primary/50">
                  <Link href={`/stays/${stay.publicId}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" aria-label={`Khám phá ${stay.publicName}`}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted/10">
                      {stay.coverMediaId ? (
                        <Image src={`/api/public/media/${stay.coverMediaId}`} alt={`${stay.publicName} — ảnh đại diện`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex size-full items-center justify-center px-6 text-center text-sm text-muted-foreground">Hình ảnh đang được cập nhật</div>
                      )}
                      <span className="absolute left-3 top-3 bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground">{stay.typeName}</span>
                    </div>
                    <div className="grid gap-3 p-4 sm:p-5">
                      <div className="grid gap-1.5">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground">{stay.province}{stay.ward ? ` · ${stay.ward}` : ""}</p>
                        <h3 className="font-serif text-2xl leading-tight">{stay.publicName}</h3>
                      </div>
                      {stay.description ? <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{stay.description}</p> : <p className="text-sm leading-relaxed text-muted-foreground">Một điểm dừng để bạn khám phá nhịp sống và vẻ đẹp địa phương.</p>}
                      <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-3 text-sm">
                        <span className="text-muted-foreground">{stay.productCount} lựa chọn lưu trú</span>
                        <span className="font-medium text-primary">Khám phá <span aria-hidden="true">↗</span></span>
                      </div>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid gap-2 rounded-xl border border-dashed border-border/70 px-5 py-10 text-center">
            <h3 className="font-serif text-2xl">Chưa có điểm dừng phù hợp</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">Thử một tỉnh hoặc thành phố khác để xem các cơ sở đang hoạt động.</p>
            {province ? <Link href="/stays" className="mx-auto mt-2 min-h-11 content-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">Xem tất cả cơ sở</Link> : null}
          </div>
        )}
      </section>
      <footer className="border-t border-border/50 pt-5 text-xs text-muted-foreground">Mỗi hành trình, một miền ký ức.</footer>
      <ContactCta />
      <SiteFooter />
    </main>
  );
}
