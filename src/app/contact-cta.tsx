import Link from "next/link";
import { EMPTY_CONTACT, hasAnyChannel } from "@/lib/contact";
import { getPublicContact } from "@/server/pricing-admin";

/** Contact block for public pages: HH Travel is an intermediary, so enquiries go to staff. */
export async function ContactCta({ about }: { about?: string }) {
  const contact = await getPublicContact().catch(() => EMPTY_CONTACT);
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
      {hasAnyChannel(contact) ? (
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {contact.hotline ? <ContactLine label="Hotline" value={contact.hotline} /> : null}
          {contact.zalo ? <ContactLine label="Zalo" value={contact.zalo} /> : null}
          {contact.email ? <ContactLine label="Email" value={contact.email} /> : null}
          {contact.facebookUrl ? <ContactLine label="Facebook" value={contact.facebookUrl.replace(/^https:\/\/(www\.)?/i, "")} /> : null}
          {contact.address ? <ContactLine label="Văn phòng" value={contact.address} /> : null}
          {contact.hours ? <ContactLine label="Giờ làm việc" value={contact.hours} /> : null}
        </dl>
      ) : (
        <Link className="inline-flex min-h-12 w-fit items-center justify-center rounded-md border border-border px-5 text-sm font-medium" href="/#contact">Xem thông tin liên hệ</Link>
      )}
    </section>
  );
}

function ContactLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words font-medium">{value}</dd>
    </div>
  );
}
