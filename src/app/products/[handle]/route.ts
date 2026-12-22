import { NextRequest, NextResponse } from "next/server";
import { getPropertyListings } from "../../../lib/rentcafe";
import { propertyImages } from "../../../data/property-images";
import { addressKey, propertyPath } from "../../../lib/seo";

/**
 * The old Shopify site kept every property at /products/<handle>. Google still
 * has those addresses, so each one is sent for good to the matching new
 * property page. A handle we cannot match goes to the full list.
 */
export async function GET(request: NextRequest, { params }: { params: { handle: string } }) {
  const handle = params.handle.toLowerCase();
  const listings = await getPropertyListings();
  let target = "/properties";

  // 1. The handle is one we recorded when the photos were copied over.
  const entry = propertyImages.find((e) => e.shopifyUrl.toLowerCase().endsWith(`/products/${handle}`));
  const wanted = entry
    ? [addressKey(entry.address), addressKey(entry.name)].filter(Boolean)
    : [];

  // 2. Otherwise read the address out of the handle itself ("1208-fairway-cleveland").
  if (wanted.length === 0) {
    const fromHandle = addressKey(handle.replace(/-/g, " "));
    if (fromHandle) wanted.push(fromHandle);
  }

  const match =
    listings.find((l) => entry && l.property.website === entry.shopifyUrl) ||
    listings.find((l) => {
      const keys = [addressKey(l.property.address), addressKey(l.property.propertyName)];
      return wanted.some((w) => keys.includes(w));
    });

  // 3. A community with no street number ("Vance Village"): match on the name.
  const byName =
    !match && entry
      ? listings.find((l) =>
          l.property.propertyName.toLowerCase().startsWith(entry.name.toLowerCase())
        )
      : undefined;

  const found = match || byName;
  if (found) target = propertyPath(found);

  return NextResponse.redirect(new URL(target, request.url), 301);
}
