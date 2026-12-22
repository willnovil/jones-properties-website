import { NextRequest, NextResponse } from "next/server";
import { pageRedirects } from "../../../data/landing-pages";

/** Old Shopify page addresses (/pages/we-buy-houses) go to the matching new page. */
export function GET(request: NextRequest, { params }: { params: { handle: string } }) {
  const target = pageRedirects[params.handle.toLowerCase()] || "/";
  return NextResponse.redirect(new URL(target, request.url), 301);
}
