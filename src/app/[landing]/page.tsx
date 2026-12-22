import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PropertyCard from "../../components/PropertyCard";
import JsonLd from "../../components/seo/JsonLd";
import { getPropertyListings } from "../../lib/rentcafe";
import { getLandingPage, landingPages, LandingPage } from "../../data/landing-pages";
import {
  milesFromLee,
  propertyPath,
  rentRangeText,
  rentStats,
  sortListings,
} from "../../lib/seo";
import { abs, OFFICE } from "../../lib/site";
import type { PropertyListing } from "../../lib/types";

export const revalidate = 900;
export const dynamicParams = false;

interface Props {
  params: { landing: string };
}

export function generateStaticParams() {
  return landingPages.map((p) => ({ landing: p.slug }));
}

async function load(page: LandingPage): Promise<PropertyListing[]> {
  const all = await getPropertyListings();
  const matches = all.filter(page.filter);
  if (page.slug.startsWith("rentals-near-lee-university")) {
    return [...matches].sort((a, b) => (milesFromLee(a) || 0) - (milesFromLee(b) || 0));
  }
  return sortListings(matches);
}

function fill(text: string, listings: PropertyListing[]): string {
  const available = listings.filter((l) => l.availableCount > 0).length;
  return text.replace("{count}", String(listings.length)).replace("{available}", String(available));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getLandingPage(params.landing);
  if (!page) return { title: "Page Not Found" };
  const listings = await load(page);
  const description = fill(page.description, listings);
  return {
    title: page.title,
    description,
    alternates: { canonical: `/${page.slug}` },
    // A page with nothing on it should not sit in Google until it has listings again.
    robots: listings.length === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title: page.title, description, url: `/${page.slug}` },
  };
}

/** Questions answered only from the live feed and the office details. */
function buildFaq(page: LandingPage, listings: PropertyListing[]) {
  const [one, many] = page.noun;
  const available = listings.filter((l) => l.availableCount > 0);
  const stats = rentStats(listings);
  const faq: { q: string; a: string }[] = [];

  faq.push({
    q: `How many ${many} does Jones Properties have in Cleveland, TN?`,
    a: `Right now this page lists ${listings.length} ${listings.length === 1 ? one : many}. ${
      available.length > 0
        ? `${available.length} ${available.length === 1 ? "has" : "have"} an opening today.`
        : "None has an opening today, but that changes often, so call the office to ask what is coming up."
    }`,
  });

  if (stats) {
    faq.push({
      q: "How much is the rent?",
      a: `Rents listed on this page today run from ${rentRangeText(stats)} a month. The exact rent for each home is on its own page.`,
    });
  }

  faq.push({
    q: "How do I see one of these in person?",
    a: `Call the Jones Properties office at ${OFFICE.phone}, ${OFFICE.hours}, and we will arrange a showing. The office is at ${OFFICE.street}, ${OFFICE.city}, ${OFFICE.state} ${OFFICE.zip}.`,
  });

  faq.push({
    q: "Who owns and manages these properties?",
    a: "Jones Properties does. We are a local, family-owned company in Cleveland, Tennessee, and we own and look after the properties we rent, so you deal with the owner directly.",
  });

  return faq;
}

export default async function LandingRoute({ params }: Props) {
  const page = getLandingPage(params.landing);
  if (!page) notFound();

  const listings = await load(page);
  const available = listings.filter((l) => l.availableCount > 0);
  const stats = rentStats(listings);
  const faq = buildFaq(page, listings);
  const [one, many] = page.noun;
  const nearLee = page.slug.startsWith("rentals-near-lee-university");
  const related = page.related
    .map((slug) => getLandingPage(slug))
    .filter((p): p is LandingPage => Boolean(p));

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.h1,
    numberOfItems: listings.length,
    itemListElement: listings.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: l.property.propertyName,
      url: abs(propertyPath(l)),
    })),
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      { "@type": "ListItem", position: 2, name: "Properties", item: abs("/properties") },
      { "@type": "ListItem", position: 3, name: page.h1, item: abs(`/${page.slug}`) },
    ],
  };

  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      {listings.length > 0 && <JsonLd data={itemList} />}
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqData} />

      {/* Page header */}
      <section className="bg-primary py-16">
        <div className="container-custom">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-body text-sm mb-6">
            <Link href="/" className="text-white/60 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/30">/</span>
            <Link href="/properties" className="text-white/60 hover:text-white transition-colors">
              Properties
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-white/90">{page.label}</span>
          </nav>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-white mb-5">
            {page.h1}
          </h1>
          <div className="max-w-3xl space-y-4">
            {page.intro.map((p) => (
              <p key={p} className="font-body text-white/80 text-lg leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Listings */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <p className="font-body text-foreground/70 mb-8">
            <strong className="text-primary">
              {listings.length} {listings.length === 1 ? one : many}
            </strong>
            {available.length > 0 && <> · {available.length} available now</>}
            {stats && <> · rent from {rentRangeText(stats)} a month</>}
          </p>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => {
                const miles = nearLee ? milesFromLee(listing) : null;
                return (
                  <div key={listing.property.propertyId} className="flex flex-col">
                    <PropertyCard listing={listing} />
                    {miles !== null && (
                      <p className="font-body text-foreground/60 text-sm mt-2 pl-1">
                        {miles < 0.1 ? "Less than 0.1" : miles.toFixed(1)} mile from Lee University
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-100 p-10 text-center">
              <h2 className="font-heading text-xl font-bold text-primary mb-2">
                Nothing listed here right now
              </h2>
              <p className="font-body text-foreground/60 mb-6">
                Call the office at{" "}
                <a href={`tel:${OFFICE.phoneTel}`} className="text-accent font-semibold">
                  {OFFICE.phone}
                </a>{" "}
                and we will tell you what is coming up.
              </p>
              <Link href="/properties" className="btn-primary">
                See all properties
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Questions */}
      <section className="section-padding bg-white">
        <div className="container-custom max-w-3xl">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-8">
            Common questions
          </h2>
          <dl className="space-y-6">
            {faq.map((f) => (
              <div key={f.q}>
                <dt className="font-heading text-lg font-semibold text-primary mb-2">{f.q}</dt>
                <dd className="font-body text-foreground/70 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Other searches */}
      {related.length > 0 && (
        <section className="section-padding bg-background">
          <div className="container-custom">
            <h2 className="font-heading text-2xl font-bold text-primary mb-6">
              More rentals in Cleveland, TN
            </h2>
            <ul className="flex flex-wrap gap-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/${r.slug}`}
                    className="inline-block bg-white border border-gray-200 hover:border-accent text-primary font-body font-semibold text-sm py-2 px-4 rounded-full transition-colors"
                  >
                    {r.h1}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/properties"
                  className="inline-block bg-white border border-gray-200 hover:border-accent text-primary font-body font-semibold text-sm py-2 px-4 rounded-full transition-colors"
                >
                  All Jones Properties rentals
                </Link>
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* Call */}
      <section className="bg-primary py-14">
        <div className="container-custom flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
              Want to see one?
            </h2>
            <p className="font-body text-white/80">
              Call{" "}
              <a href={`tel:${OFFICE.phoneTel}`} className="font-semibold text-white underline">
                {OFFICE.phone}
              </a>
              , {OFFICE.hours}.
            </p>
          </div>
          <Link
            href="/contact"
            className="bg-white hover:bg-gray-100 text-primary font-semibold py-3 px-8 rounded transition-colors duration-200 whitespace-nowrap"
          >
            Contact the office
          </Link>
        </div>
      </section>
    </>
  );
}
