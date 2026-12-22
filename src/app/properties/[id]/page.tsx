import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { getPropertyBySlugOrId, getPropertyListings } from "../../../lib/rentcafe";
import PropertyGallery from "../../../components/PropertyGallery";
import PropertyDetails from "../../../components/PropertyDetails";
import PropertyCard from "../../../components/PropertyCard";
import JsonLd from "../../../components/seo/JsonLd";
import {
  bathsOf,
  bedsLabel,
  bedsOf,
  clip,
  fullAddress,
  hasStreetNumber,
  milesBetween,
  propertyPath,
  rentRangeText,
  sqftOf,
  typeNoun,
} from "../../../lib/seo";
import { abs, OFFICE } from "../../../lib/site";
import type { PropertyListing } from "../../../lib/types";
import { getNotice } from "../../../data/property-notices";

export const revalidate = 900;

interface Props {
  params: { id: string };
}

/** Which search page a property belongs under. */
function categoryFor(listing: PropertyListing): { href: string; label: string } {
  if (listing.property.type === "apartment") {
    return { href: "/apartments-for-rent-cleveland-tn", label: "Apartments for Rent in Cleveland, TN" };
  }
  if (listing.property.type === "house") {
    return { href: "/houses-for-rent-cleveland-tn", label: "Houses for Rent in Cleveland, TN" };
  }
  return {
    href: "/commercial-space-for-lease-cleveland-tn",
    label: "Commercial Space for Lease in Cleveland, TN",
  };
}

function pageTitle(listing: PropertyListing): string {
  const { property } = listing;
  const beds = bedsLabel(bedsOf(listing));
  const place = `${property.city}, ${property.state}`;
  const named = !hasStreetNumber(property.propertyName);

  if (property.type === "commercial") {
    return `${property.propertyName} | Commercial Space in ${place}`;
  }
  if (property.type === "apartment") {
    const plural = named ? "Apartments" : "Apartment";
    return `${property.propertyName} | ${beds ? `${beds} ` : ""}${plural} in ${place}`;
  }
  return `${property.propertyName} | ${beds ? `${beds} ` : ""}House for Rent in ${place}`;
}

function pageDescription(listing: PropertyListing): string {
  const { property } = listing;
  const beds = bedsLabel(bedsOf(listing));
  const lease = property.type === "commercial" ? "for lease" : "for rent";
  const lead = `${beds ? `${beds.toLowerCase()} ` : ""}${typeNoun(property.type).toLowerCase()} ${lease} at ${fullAddress(listing)}.`;
  const rent =
    listing.minRent > 0
      ? ` Rent ${rentRangeText({ min: listing.minRent, max: listing.maxRent || listing.minRent })} a month.`
      : "";
  const notice = listing.availableCount > 0 ? undefined : getNotice(property.propertyId);
  const open = listing.availableCount > 0 ? " Available now." : notice ? ` ${notice.message}` : "";
  const head = `${lead.charAt(0).toUpperCase()}${lead.slice(1)}${rent}${open}`;
  return clip(`${head} ${property.description || `Call Jones Properties at ${OFFICE.phone}.`}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getPropertyBySlugOrId(params.id);

  if (!listing) {
    return { title: "Property Not Found", robots: { index: false, follow: true } };
  }

  const title = pageTitle(listing);
  const description = pageDescription(listing);
  const path = propertyPath(listing);

  return {
    // Long titles drop the "| Jones Properties" ending so Google does not cut off the address.
    title: title.length > 48 ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: listing.property.images.length > 0 ? [listing.property.images[0].url] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const listings = await getPropertyListings();
  return listings.map((l) => ({ id: l.property.slug || l.property.propertyId }));
}

/** Up to three other properties of the same kind: open ones first, then the nearest. */
function similarTo(listing: PropertyListing, all: PropertyListing[]): PropertyListing[] {
  const { latitude, longitude } = listing.property;
  const distance = (l: PropertyListing) =>
    latitude && longitude && l.property.latitude && l.property.longitude
      ? milesBetween(latitude, longitude, l.property.latitude, l.property.longitude)
      : 99;
  return all
    .filter(
      (l) =>
        l.property.propertyId !== listing.property.propertyId &&
        l.property.type === listing.property.type
    )
    .sort((a, b) => {
      const open = (b.availableCount > 0 ? 1 : 0) - (a.availableCount > 0 ? 1 : 0);
      return open !== 0 ? open : distance(a) - distance(b);
    })
    .slice(0, 3);
}

export default async function PropertyPage({ params }: Props) {
  const listing = await getPropertyBySlugOrId(params.id);

  if (!listing) {
    notFound();
  }

  // Old numeric addresses (/properties/662217) move to the readable one for good.
  if (listing.property.slug && params.id !== listing.property.slug) {
    permanentRedirect(propertyPath(listing));
  }

  const { property } = listing;
  const all = await getPropertyListings();
  const similar = similarTo(listing, all);
  const category = categoryFor(listing);
  const url = abs(propertyPath(listing));

  const beds = bedsOf(listing);
  const baths = bathsOf(listing);
  const sqft = sqftOf(listing);

  const facts: { label: string; value: string }[] = [
    { label: "Type", value: typeNoun(property.type) },
  ];
  if (beds.length > 0) facts.push({ label: "Bedrooms", value: bedsLabel(beds).replace(" Bedroom", "") });
  if (baths.length > 0) {
    facts.push({
      label: "Baths",
      value: baths.length === 1 ? String(baths[0]) : `${baths[0]} to ${baths[baths.length - 1]}`,
    });
  }
  if (sqft) {
    facts.push({
      label: "Size",
      value:
        sqft.min === sqft.max
          ? `${sqft.min.toLocaleString("en-US")} sq ft`
          : `${sqft.min.toLocaleString("en-US")} to ${sqft.max.toLocaleString("en-US")} sq ft`,
    });
  }
  if (listing.minRent > 0) {
    facts.push({
      label: "Rent",
      value: `${rentRangeText({ min: listing.minRent, max: listing.maxRent || listing.minRent })} a month`,
    });
  }
  if (property.zip) facts.push({ label: "ZIP code", value: property.zip });

  const placeType =
    property.type === "apartment"
      ? hasStreetNumber(property.propertyName)
        ? "Apartment"
        : "ApartmentComplex"
      : property.type === "house"
      ? "SingleFamilyResidence"
      : "Place";

  const propertyJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: pageTitle(listing),
    description: pageDescription(listing),
    url,
    ...(property.images.length > 0 && {
      image: property.images.slice(0, 6).map((img) => img.url),
    }),
    about: {
      "@type": placeType,
      name: property.propertyName,
      address: {
        "@type": "PostalAddress",
        streetAddress: property.address,
        addressLocality: property.city,
        addressRegion: property.state,
        ...(property.zip && { postalCode: property.zip }),
        addressCountry: "US",
      },
      ...(property.latitude &&
        property.longitude && {
          geo: {
            "@type": "GeoCoordinates",
            latitude: property.latitude,
            longitude: property.longitude,
          },
        }),
      ...(placeType !== "Place" &&
        beds.length === 1 && { numberOfBedrooms: beds[0] }),
      ...(placeType !== "Place" &&
        baths.length === 1 && { numberOfBathroomsTotal: baths[0] }),
      ...(sqft &&
        sqft.min === sqft.max && {
          floorSize: { "@type": "QuantitativeValue", value: sqft.min, unitCode: "FTK" },
        }),
    },
    ...(listing.minRent > 0 && {
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: listing.minRent,
        availability:
          listing.availableCount > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
        seller: { "@type": "RealEstateAgent", name: OFFICE.name, url: abs("/") },
      },
    }),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      { "@type": "ListItem", position: 2, name: category.label, item: abs(category.href) },
      { "@type": "ListItem", position: 3, name: property.propertyName, item: url },
    ],
  };

  return (
    <>
      <JsonLd data={propertyJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      {/* Breadcrumb */}
      <div className="bg-primary py-4">
        <div className="container-custom">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-body text-sm">
            <Link href="/" className="text-white/60 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/30">/</span>
            <Link href={category.href} className="text-white/60 hover:text-white transition-colors">
              {category.label}
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-white/90">{property.propertyName}</span>
          </nav>
        </div>
      </div>

      {/* Content */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Gallery - 3 cols */}
            <div className="lg:col-span-3">
              <PropertyGallery
                images={property.images}
                propertyName={`${property.propertyName}, ${property.city}, ${property.state}`}
              />

              {/* At a glance */}
              <div className="bg-white rounded-lg border border-gray-100 p-6 mt-6">
                <h2 className="font-heading text-xl font-bold text-primary mb-4">At a glance</h2>
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="font-body text-foreground/60 text-xs uppercase tracking-wider">
                        {f.label}
                      </dt>
                      <dd className="font-heading text-base font-semibold text-primary">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="font-body text-foreground/70 text-sm mt-5">
                  {fullAddress(listing)}.{" "}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      fullAddress(listing)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent font-semibold hover:underline"
                  >
                    Open in Google Maps
                  </a>
                </p>
              </div>
            </div>

            {/* Details - 2 cols */}
            <div className="lg:col-span-2">
              <PropertyDetails listing={listing} />
            </div>
          </div>
        </div>
      </section>

      {/* Similar */}
      {similar.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-custom">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-8">
              {property.type === "commercial"
                ? "More commercial space in Cleveland, TN"
                : property.type === "house"
                ? "More houses for rent in Cleveland, TN"
                : "More apartments for rent in Cleveland, TN"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.map((l) => (
                <PropertyCard key={l.property.propertyId} listing={l} />
              ))}
            </div>
            <div className="mt-8">
              <Link href={category.href} className="btn-primary">
                See all: {category.label}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
