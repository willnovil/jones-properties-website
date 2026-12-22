/**
 * One place for the site's public address and office details.
 *
 * SITE_URL has no "www": the live domain answers on https://jonesproperties.biz
 * and sends www there, and that is the address Google already knows.
 */
export const SITE_URL = "https://jonesproperties.biz";

/** Hosts that may be indexed. Every other host (vercel.app previews) is sent noindex. */
export const LIVE_HOSTS = ["jonesproperties.biz", "www.jonesproperties.biz"];

export const OFFICE = {
  name: "Jones Properties",
  phone: "(423) 472-4000",
  phoneTel: "+14234724000",
  email: "ehale@jonesmanagement.com",
  street: "201 Keith Street SW, Suite 80",
  city: "Cleveland",
  state: "TN",
  zip: "37311",
  hours: "Monday to Friday, 8am to 5pm",
};

export function abs(path = "/"): string {
  if (path === "/" || path === "") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
