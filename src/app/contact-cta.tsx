import { ArrowDownIcon } from "@/components/icons";

/** Short prompt on public pages; the contact channels themselves live in the shared footer. */
export function ContactCta({ about }: { about?: string }) {
  return (
    <section className="grid gap-3 rounded-xl border border-border/70 bg-card p-5 sm:p-7" aria-labelledby="cta-title">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Liên hệ HH Travel</p>
      <h2 id="cta-title" className="font-serif text-2xl sm:text-3xl">Muốn biết giá theo ngày đi?</h2>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Gửi cho chúng tôi {about ? <>tên chỗ nghỉ <strong className="font-medium text-foreground">{about}</strong>, </> : "tên chỗ nghỉ, "}
        ngày đi và số người. Nhân viên sẽ tư vấn và báo giá từng đêm theo đúng ngày của bạn.
      </p>
      <a className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" href="#contact">
        Xem cách liên hệ <ArrowDownIcon size={16} />
      </a>
    </section>
  );
}
