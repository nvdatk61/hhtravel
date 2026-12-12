import Link from "next/link";
import { listPublicProperties } from "@/server/catalog";

export const metadata = {
  title: "Chỗ nghỉ được chọn lọc | HH Travel",
  description: "Khám phá các cơ sở lưu trú và sản phẩm nghỉ dưỡng được HH Travel chọn lọc.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PublicStaysPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawProvince = Array.isArray(params.province) ? params.province[0] : params.province;
  const province = typeof rawProvince === "string" ? rawProvince.trim().slice(0, 100) : "";
  const stays = await listPublicProperties(province || undefined);

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8">
      <header className="grid gap-3">
        <Link href="/" className="text-sm underline">HH Travel</Link>
        <p className="text-sm text-muted-foreground">Danh mục công khai</p>
        <h1 className="text-3xl font-semibold text-balance">Những chốn nghỉ đáng nhớ</h1>
        <p className="max-w-2xl text-muted-foreground leading-relaxed">Tìm cơ sở lưu trú theo tỉnh, rồi khám phá những lựa chọn phù hợp cho hành trình của bạn.</p>
      </header>
      <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <label className="grid min-w-56 flex-1 gap-1 text-sm">Tỉnh / thành phố
          <input className="rounded-md border border-input bg-background px-3 py-2" name="province" defaultValue={province} maxLength={100} placeholder="Ví dụ: Đà Nẵng" />
        </label>
        <button className="rounded-md bg-primary px-4 py-2 text-primary-foreground" type="submit">Tìm cơ sở</button>
        {province ? <Link href="/stays" className="rounded-md border border-border px-4 py-2">Xóa lọc</Link> : null}
      </form>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Cơ sở lưu trú">
        {stays.map((stay) => (
          <article className="flex min-h-52 flex-col justify-between rounded-xl border border-border bg-card p-5" key={stay.publicId}>
            <div className="grid gap-2">
              <p className="text-sm text-muted-foreground">{stay.typeName} · {stay.province}{stay.ward ? ` · ${stay.ward}` : ""}</p>
              <h2 className="text-xl font-semibold"><Link href={`/stays/${stay.publicId}`} className="hover:underline">{stay.publicName}</Link></h2>
              {stay.description ? <p className="text-sm leading-relaxed text-muted-foreground">{stay.description}</p> : null}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 text-sm">
              <span>{stay.productCount} lựa chọn lưu trú</span>
              <Link className="font-medium underline" href={`/stays/${stay.publicId}`}>Khám phá</Link>
            </div>
          </article>
        ))}
      </section>
      {stays.length === 0 ? <p className="rounded-lg border border-border p-5 text-sm text-muted-foreground">Chưa có cơ sở công khai phù hợp với địa điểm này.</p> : null}
    </main>
  );
}
