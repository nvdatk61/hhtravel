import Link from "next/link";
import { getPublicContact } from "@/server/pricing-admin";

/** Contact block for public pages: HH Travel is an intermediary, so enquiries go to staff. */
export async function ContactCta({ about }: { about?: string }) {
  const { hotline, facebookUrl } = await getPublicContact().catch(() => ({
    hotline: "",
    facebookUrl: "",
  }));
  const telHref = hotline ? `tel:${hotline.replace(/[^\d+]/g, "")}` : "";
  const button =
    "inline-flex min-h-12 items-center justify-center rounded-md px-5 text-sm font-medium transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <section className="grid gap-4 rounded-xl border border-border/70 bg-card p-5 sm:p-7" aria-labelledby="cta-title">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Liên hệ HH Travel</p>
        <h2 id="cta-title" className="mt-1 font-serif text-2xl sm:text-3xl">Muốn biết giá theo ngày đi?</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Gửi cho chúng tôi {about ? <>tên chỗ nghỉ <strong className="font-medium text-foreground">{about}</strong>, </> : "tên chỗ nghỉ, "}
          ngày đi và số người. Nhân viên sẽ tư vấn và báo giá từng đêm theo đúng ngày của bạn.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {telHref ? <a className={`${button} bg-primary text-primary-foreground`} href={telHref}>Gọi {hotline}</a> : null}
        {facebookUrl ? (
          <a className={`${button} border border-border`} href={facebookUrl} target="_blank" rel="noopener noreferrer">Nhắn qua Facebook</a>
        ) : null}
        {!telHref && !facebookUrl ? (
          <Link className={`${button} border border-border`} href="/#contact">Xem thông tin liên hệ</Link>
        ) : null}
      </div>
    </section>
  );
}
