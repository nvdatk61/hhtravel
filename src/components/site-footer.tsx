import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { FooterAuthLink } from "@/components/footer-auth-link";
import { ArrowUpRightIcon, ClockIcon, FacebookIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { EMPTY_CONTACT, hasAnyChannel, mailHref, telHref, type PublicContact } from "@/lib/contact";
import { getPublicContact } from "@/server/pricing-admin";

/** Footer shared by every public page; carries the real contact channels. */
export async function SiteFooter({ contact: given }: { contact?: PublicContact }) {
  const contact = given ?? (await getPublicContact().catch(() => EMPTY_CONTACT));
  const hasContact = hasAnyChannel(contact) || Boolean(contact.address || contact.hours);
  return (
        <footer className="site-footer" id="contact" aria-labelledby="footer-title">
          <div className="footer-inner section-wrap">
            <div className="footer-brand">
              <Link className="wordmark footer-wordmark" href="/" aria-label="HH Travel, về trang chủ">
                <Image className="wordmark-logo" src="/brand/hh-mark.png" alt="" width={256} height={256} /><span className="wordmark-name">HH TRAVEL</span>
              </Link>
              <p id="footer-title">Đơn vị kết nối khách hàng với các cơ sở lưu trú.</p>
              <p className="footer-note">Gửi kèm tên chỗ nghỉ, ngày đi và số người để chúng tôi tư vấn nhanh hơn.</p>
            </div>
            {hasContact ? (
              <div className="footer-contact">
                <p className="footer-contact-title">Liên hệ tư vấn</p>
                <ul className="contact-grid">
                  {contact.hotline ? <ContactCard icon={<PhoneIcon size={20} />} label="Hotline" value={contact.hotline} href={telHref(contact.hotline)} /> : null}
                  {contact.email ? <ContactCard icon={<MailIcon size={20} />} label="Email" value={contact.email} href={mailHref(contact.email)} wide={contact.email.length > 20} /> : null}
                  {contact.facebookUrl ? <ContactCard icon={<FacebookIcon size={20} />} label="Facebook" value={contact.facebookUrl.replace(/^https:\/\/(www\.)?/i, "").replace(/\/$/, "")} href={contact.facebookUrl} external wide={contact.facebookUrl.length > 30} /> : null}
                  {contact.address ? <ContactCard icon={<MapPinIcon size={20} />} label="Văn phòng" value={contact.address} wide /> : null}
                  {contact.hours ? <ContactCard icon={<ClockIcon size={20} />} label="Giờ làm việc" value={contact.hours} wide /> : null}
                </ul>
              </div>
            ) : null}
            <nav className="footer-links" aria-labelledby="footer-links-title">
              <p className="footer-contact-title" id="footer-links-title">Liên kết</p>
              <Link href="/#top">Trang chủ</Link>
              <Link href="/stays">Xem chỗ nghỉ</Link>
              <FooterAuthLink />
            </nav>
          </div>
          <p className="footer-copy section-wrap">© HH Travel</p>
        </footer>
  );
}

/** One contact channel: a tappable card when it has a link, plain otherwise. */
function ContactCard({
  icon,
  label,
  value,
  href,
  external = false,
  wide = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  wide?: boolean;
}) {
  const body = (
    <>
      <span className="contact-icon" aria-hidden="true">{icon}</span>
      <span className="contact-text">
        <span className="contact-label">{label}</span>
        <span className="contact-value">{value}</span>
      </span>
      {href ? <ArrowUpRightIcon size={16} className="contact-arrow" /> : null}
    </>
  );
  return (
    <li className={wide ? "contact-wide" : undefined}>
      {href ? (
        <a className="contact-card" href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {body}
        </a>
      ) : (
        <div className="contact-card">{body}</div>
      )}
    </li>
  );
}

