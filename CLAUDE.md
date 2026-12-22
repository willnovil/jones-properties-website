# Jones Properties website (rebuild of jonesproperties.biz)

Next.js 14 site that will replace the Shopify store at https://jonesproperties.biz. As of 2026-12-22 the
live domain is STILL Shopify; this site runs only on its Vercel test addresses
(jones-properties-website.vercel.app, jones-properties.vercel.app). A push to `main` deploys there.

Two folders on Will's PC hold this repo: `C:\Users\wjone\jones-properties` (clean) and
`C:\Users\wjone\jones-properties-website` (has uncommitted September 2026 work: Resident Hub, QR cards,
and a switch that limits the site to the Jones Ventures properties). Do not delete that work; ask Will
before committing it.

## Where the listings come from
- `src/lib/rentcafe.ts` reads the RentCafe feed (58 properties) and adds the Shopify-only properties in
  `src/data/property-images.ts` (photos and old addresses). Needs `.env.local` (RentCafe token).
- A named community ("Stratford Arms", "Vance Village Condos") is an apartment; a listing named by its
  street address is a house. Exceptions go in `PROPERTY_TYPE_OVERRIDES`.

## Search engine setup (added 2026-12-22). Goal from Will: be first in Google for Cleveland, TN rentals
- `src/lib/site.ts`: the one public address, `https://jonesproperties.biz` (no www: that is what the live
  domain uses and what Google knows), plus office name, address and phone. Keep these identical to the
  Google Business listing.
- `src/data/landing-pages.ts`: one search page per thing people type ("houses for rent Cleveland TN",
  "2 bedroom apartments", "near Lee University", ZIP codes). Add an entry and the page, sitemap line and
  footer link appear. Template: `src/app/[landing]/page.tsx`. Counts, rents and the questions on each page
  are worked out from the live feed. Never write a policy (pets, deposits, fees) there unless the office
  confirmed it.
- Property pages live at readable addresses (`/properties/stratford-arms-900-stratford-circle-cleveland-tn`),
  made by `assignSlugs()` in `src/lib/seo.ts`. The old numeric address still works and forwards.
- Old Shopify addresses forward for good (301): `/products/*` to the matching property, `/collections/*`
  and `/pages/*` by the tables at the bottom of `landing-pages.ts`, `/blogs/*` to About. This is what
  keeps the Google rankings at cutover. Do not remove these routes.
- `next.config.mjs` tells search engines to ignore every host except jonesproperties.biz, so test
  addresses never compete with the live site.
- Every page has one h1, a canonical tag, a description under 160 characters, and structured data
  (business on every page; listing + breadcrumbs on property pages; list + questions on search pages).

## Still to do for the launch (needs Will)
1. Decide which properties show (everything in the feed, or the Jones Ventures set only).
2. Point jonesproperties.biz at Vercel (domain is on Shopify today; expect the same locked-record
   problem Village Green had). Set www to forward to the bare domain.
3. Google Search Console: verify jonesproperties.biz, submit `/sitemap.xml`.
4. Google Business listing for Jones Properties: claim, set category, link to this site, add photos, ask
   tenants for reviews. This decides the map results, which the website alone cannot win.
