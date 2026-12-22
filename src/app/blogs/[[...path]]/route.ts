import { NextRequest, NextResponse } from "next/server";

/** The old Shopify blog had no articles; its address goes to the About page. */
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/about", request.url), 301);
}
