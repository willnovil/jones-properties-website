import { NextRequest, NextResponse } from "next/server";
import { collectionRedirects } from "../../../data/landing-pages";

/** Old Shopify collection addresses (/collections/houses) go to the new search pages. */
export function GET(request: NextRequest, { params }: { params: { handle?: string[] } }) {
  const handle = (params.handle?.[0] || "").toLowerCase();
  const target = collectionRedirects[handle] || "/properties";
  return NextResponse.redirect(new URL(target, request.url), 301);
}
