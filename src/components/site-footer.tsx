import Link from "next/link";
import { EMPTY_CONTACT, hasAnyChannel, type PublicContact } from "@/lib/contact";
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
                <span className="wordmark-mark">HH</span><span className="wordmark-name">TRAVEL</span>
              </Link>
              <p id="footer-title">Đơn vị kết nối khách hàng với các cơ sở lưu trú.</p>
              <p className="footer-note">Gửi kèm tên chỗ nghỉ, ngày đi và số người để chúng tôi tư vấn nhanh hơn.</p>
            </div>
            {hasContact ? (
              <dl className="footer-contact">
                {contact.hotline ? <div><dt>Hotline</dt><dd>{contact.hotline}</dd></div> : null}
                {contact.zalo ? <div><dt>Zalo</dt><dd>{contact.zalo}</dd></div> : null}
                {contact.email ? <div><dt>Email</dt><dd>{contact.email}</dd></div> : null}
                {contact.facebookUrl ? <div><dt>Facebook</dt><dd>{contact.facebookUrl.replace(/^https:\/\/(www\.)?/i, "")}</dd></div> : null}
                {contact.address ? <div><dt>Văn phòng</dt><dd>{contact.address}</dd></div> : null}
                {contact.hours ? <div><dt>Giờ làm việc</dt><dd>{contact.hours}</dd></div> : null}
              </dl>
            ) : null}
            <nav className="footer-links" aria-label="Liên kết chân trang">
              <Link href="/stays">Xem chỗ nghỉ</Link>
              <Link href="/login">Nhân viên đăng nhập</Link>
            </nav>
          </div>
          <p className="footer-copy section-wrap">© HH Travel</p>
        </footer>
  );
}
