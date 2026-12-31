import Link from "next/link";
import { ArrowUpRightIcon, ChatIcon, ClockIcon, FacebookIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { EMPTY_CONTACT, hasAnyChannel, mailHref, telHref, zaloHref, type PublicContact } from "@/lib/contact";
import { getPublicContact } from "@/server/pricing-admin";

/** Footer shared by every public page: a dark "contact" band with the real channels, then the brand bar. */
export async function SiteFooter({ contact: given }: { contact?: PublicContact }) {
  const contact = given ?? (await getPublicContact().catch(() => EMPTY_CONTACT));
  const channels = [
    contact.hotline && { key: "hotline", icon: <PhoneIcon size={18} />, label: "Hotline", value: contact.hotline, href: telHref(contact.hotline) },
    contact.zalo && { key: "zalo", icon: <ChatIcon size={18} />, label: "Zalo", value: contact.zalo, href: zaloHref(contact.zalo), external: true },
    contact.email && { key: "email", icon: <MailIcon size={18} />, label: "Email", value: contact.email, href: mailHref(contact.email) },
    contact.facebookUrl && {
      key: "facebook",
      icon: <FacebookIcon size={18} />,
      label: "Facebook",
      value: contact.facebookUrl.replace(/^https:\/\/(www\.)?/i, "").replace(/\/$/, ""),
      href: contact.facebookUrl,
      external: true,
    },
  ].filter(Boolean) as { key: string; icon: React.ReactNode; label: string; value: string; href: string; external?: boolean }[];
  const hasContact = hasAnyChannel(contact) || Boolean(contact.address || contact.hours);

  return (
    <footer className="site-footer" id="contact" aria-labelledby="footer-title">
      {hasContact ? (
        <section className="contact-band" aria-labelledby="contact-title">
          <span className="contact-ornament" aria-hidden="true">HH</span>
          <div className="contact-band-inner section-wrap">
            <div className="contact-intro">
              <p className="eyebrow"><span /> Liên hệ tư vấn</p>
              <h2 id="contact-title">Kể cho chúng tôi<br /><em>chuyến đi bạn <span className="nowrap-phrase">mong muốn.</span></em></h2>
              <p className="contact-lead">Gửi kèm tên chỗ nghỉ, ngày đi và số người, chúng tôi sẽ tư vấn và báo giá nhanh nhất.</p>
              <div className="contact-actions">
                {contact.hotline ? (
                  <a className="contact-cta contact-cta-gold" href={telHref(contact.hotline)}>
                    <PhoneIcon size={18} /> Gọi {contact.hotline}
                  </a>
                ) : null}
                {contact.zalo ? (
                  <a className="contact-cta contact-cta-line" href={zaloHref(contact.zalo)} target="_blank" rel="noopener noreferrer">
                    <ChatIcon size={18} /> Nhắn Zalo
                  </a>
                ) : null}
              </div>
            </div>

            <div className="contact-side">
              {channels.length ? (
                <ol className="contact-list">
                  {channels.map((channel, index) => (
                    <li key={channel.key}>
                      <a
                        className="contact-row"
                        href={channel.href}
                        {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        <span className="contact-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                        <span className="contact-row-icon" aria-hidden="true">{channel.icon}</span>
                        <span className="contact-row-text">
                          <span className="contact-row-label">{channel.label}</span>
                          <span className="contact-row-value">{channel.value}</span>
                        </span>
                        <ArrowUpRightIcon size={18} className="contact-row-arrow" />
                      </a>
                    </li>
                  ))}
                </ol>
              ) : null}
              {contact.address || contact.hours ? (
                <dl className="contact-meta">
                  {contact.address ? (
                    <div><dt><MapPinIcon size={16} /> Văn phòng</dt><dd>{contact.address}</dd></div>
                  ) : null}
                  {contact.hours ? (
                    <div><dt><ClockIcon size={16} /> Giờ làm việc</dt><dd>{contact.hours}</dd></div>
                  ) : null}
                </dl>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <div className="footer-bar section-wrap">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/" aria-label="HH Travel, về trang chủ">
            <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
          </Link>
          <p id="footer-title">Đơn vị kết nối khách hàng với các cơ sở lưu trú.</p>
        </div>
        <nav className="footer-links" aria-label="Liên kết chân trang">
          <Link href="/stays">Xem chỗ nghỉ</Link>
          <Link href="/login">Nhân viên đăng nhập</Link>
        </nav>
        <p className="footer-copy">© HH Travel</p>
      </div>
    </footer>
  );
}
