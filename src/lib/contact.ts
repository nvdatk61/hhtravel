/** Public contact channels of HH Travel, edited by the Admin in settings. */
export type PublicContact = {
  hotline: string;
  zalo: string;
  email: string;
  facebookUrl: string;
  address: string;
  hours: string;
};

export const EMPTY_CONTACT: PublicContact = {
  hotline: "",
  zalo: "",
  email: "",
  facebookUrl: "",
  address: "",
  hours: "",
};

const digits = (value: string) => value.replace(/[^\d+]/g, "");

export const telHref = (hotline: string) => (hotline ? `tel:${digits(hotline)}` : "");
export const zaloHref = (zalo: string) => {
  const number = digits(zalo).replace(/^\+?84/, "0");
  return number ? `https://zalo.me/${number}` : "";
};
export const mailHref = (email: string) => (email ? `mailto:${email}` : "");

export const hasAnyChannel = (c: PublicContact) => Boolean(c.hotline || c.zalo || c.email || c.facebookUrl);
