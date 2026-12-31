import type { SVGProps } from "react";

/**
 * Brand marks for the quick-contact buttons, in each platform's own colors.
 * Facebook, Zalo and Gmail glyphs come from Simple Icons (CC0); the phone and envelope are generic.
 */
type BrandProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false }) as const;

export const FacebookLogo = ({ size = 24, ...p }: BrandProps) => (
  <svg {...base(size)} {...p}><path fill="#0866FF" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg>
);

export const ZaloLogo = ({ size = 24, ...p }: BrandProps) => (
  <svg {...base(size)} {...p}><path fill="#0068FF" d="M12.49 10.2722v-.4496h1.3467v6.3218h-.7704a.576.576 0 01-.5763-.5729l-.0006.0005a3.273 3.273 0 01-1.9372.6321c-1.8138 0-3.2844-1.4697-3.2844-3.2823 0-1.8125 1.4706-3.2822 3.2844-3.2822a3.273 3.273 0 011.9372.6321l.0006.0005zM6.9188 7.7896v.205c0 .3823-.051.6944-.2995 1.0605l-.03.0343c-.0542.0615-.1815.206-.2421.2843L2.024 14.8h4.8948v.7682a.5764.5764 0 01-.5767.5761H0v-.3622c0-.4436.1102-.6414.2495-.8476L4.8582 9.23H.1922V7.7896h6.7266zm8.5513 8.3548a.4805.4805 0 01-.4803-.4798v-7.875h1.4416v8.3548H15.47zM20.6934 9.6C22.52 9.6 24 11.0807 24 12.9044c0 1.8252-1.4801 3.306-3.3066 3.306-1.8264 0-3.3066-1.4808-3.3066-3.306 0-1.8237 1.4802-3.3044 3.3066-3.3044zm-10.1412 5.253c1.0675 0 1.9324-.8645 1.9324-1.9312 0-1.065-.865-1.9295-1.9324-1.9295s-1.9324.8644-1.9324 1.9295c0 1.0667.865 1.9312 1.9324 1.9312zm10.1412-.0033c1.0737 0 1.945-.8707 1.945-1.9453 0-1.073-.8713-1.9436-1.945-1.9436-1.0753 0-1.945.8706-1.945 1.9436 0 1.0746.8697 1.9453 1.945 1.9453z" /></svg>
);

export const GmailLogo = ({ size = 24, ...p }: BrandProps) => (
  <svg {...base(size)} {...p}><path fill="#EA4335" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" /></svg>
);

/** Generic mail app mark: white envelope on blue. */
export const MailLogo = ({ size = 24, ...p }: BrandProps) => (
  <svg {...base(size)} {...p}>
    <rect width="24" height="24" rx="6" fill="#1E88E5" />
    <rect x="5" y="7" width="14" height="10" rx="1.5" fill="none" stroke="#fff" strokeWidth="1.6" />
    <path d="m5.5 8 6.5 5 6.5-5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

/** Phone app mark: white handset on green. */
export const PhoneLogo = ({ size = 24, ...p }: BrandProps) => (
  <svg {...base(size)} {...p}>
    <rect width="24" height="24" rx="6" fill="#34C759" />
    <path
      fill="#fff"
      d="M16.9 14.4c-.8-.1-1.6-.3-2.3-.6a1.2 1.2 0 0 0-1.2.3l-.9.9a9.7 9.7 0 0 1-4-4l.9-.9c.3-.3.4-.8.3-1.2-.3-.7-.5-1.5-.6-2.3A1.2 1.2 0 0 0 7.9 5.5H6.1A1.2 1.2 0 0 0 4.9 6.8a13.6 13.6 0 0 0 12.3 12.3 1.2 1.2 0 0 0 1.3-1.2v-1.8a1.2 1.2 0 0 0-1.6-1.7Z"
    />
  </svg>
);
