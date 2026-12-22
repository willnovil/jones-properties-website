/**
 * Notices from the office for a single property, keyed by its RentCafe ID.
 * The label replaces the red "Not Available" tag on the property's card and
 * page; the message shows in a banner at the top of its page.
 * Remove the entry when the notice no longer applies.
 */
export interface PropertyNotice {
  label: string;
  message: string;
}

export const propertyNotices: Record<string, PropertyNotice> = {
  // 20th Street Apartments, 555 20th Street NW (Will, 2026-12-22)
  "662220": {
    label: "Coming Soon",
    message: "Under Full Renovations. Coming soon, with move-in around March.",
  },
};

export function getNotice(propertyId: string): PropertyNotice | undefined {
  return propertyNotices[propertyId];
}
