import type { PropertyListing } from "../lib/types";
import { bedsOf, milesFromLee } from "../lib/seo";

/**
 * Search landing pages: one page per thing people type into Google
 * ("houses for rent Cleveland TN", "2 bedroom apartments Cleveland TN", ...).
 *
 * Each page lists the matching properties straight from the live feed, so the
 * counts, rents and availability on it are always current. To add a page, add
 * an entry here: the page, the sitemap entry and the footer link follow.
 *
 * Keep the words true. Do not write a policy (pets, deposits, fees, lease
 * length) into this file unless the office has confirmed it.
 */
export interface LandingPage {
  slug: string;
  /** Short name used in menus and "other searches" links. */
  label: string;
  /** Page heading. */
  h1: string;
  /** Browser title (the site name is added automatically). */
  title: string;
  /** Search result description. {count} and {available} are filled in. */
  description: string;
  /** Two short opening paragraphs. */
  intro: string[];
  /** What one of these is called, singular and plural, for the summary line. */
  noun: [string, string];
  group: "type" | "bedrooms" | "area";
  filter: (listing: PropertyListing) => boolean;
  /** Where the old Shopify collection for this group lived, if any. */
  related: string[];
}

const hasBeds = (l: PropertyListing, test: (b: number) => boolean) => bedsOf(l).some(test);
const isHome = (l: PropertyListing) => l.property.type === "apartment" || l.property.type === "house";

export const landingPages: LandingPage[] = [
  {
    slug: "apartments-for-rent-cleveland-tn",
    label: "Apartments for rent",
    h1: "Apartments for Rent in Cleveland, TN",
    title: "Apartments for Rent in Cleveland, TN",
    description:
      "{count} apartment communities in Cleveland, Tennessee, rented directly by the owner. See photos, floor plans, rent and what is open now. Call (423) 472-4000.",
    intro: [
      "Jones Properties owns and runs apartment communities across Cleveland, Tennessee, from historic buildings beside Lee University to complexes on the north side of town. You rent from the owner, and the same local office looks after the building.",
      "Every community below has its own page with photos, floor plans and current rent. Listings marked available can be seen now: call the office and we will set up a showing.",
    ],
    noun: ["apartment community", "apartment communities"],
    group: "type",
    filter: (l) => l.property.type === "apartment",
    related: [
      "1-bedroom-apartments-cleveland-tn",
      "2-bedroom-apartments-cleveland-tn",
      "rentals-near-lee-university-cleveland-tn",
      "houses-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "houses-for-rent-cleveland-tn",
    label: "Houses for rent",
    h1: "Houses for Rent in Cleveland, TN",
    title: "Houses for Rent in Cleveland, TN",
    description:
      "{count} rental houses in Cleveland, Tennessee, owned and looked after by Jones Properties. Two to six bedrooms. Photos, rent and availability. Call (423) 472-4000.",
    intro: [
      "Looking for a house to rent in Cleveland, Tennessee? Jones Properties owns single-family homes and duplexes in neighborhoods all over the city and Bradley County, from two-bedroom cottages to homes with four bedrooms or more.",
      "Each house below has its own page with photos, the number of bedrooms and baths, and the rent when it is open. If one fits, call the office and we will set up a showing.",
    ],
    noun: ["rental house", "rental houses"],
    group: "type",
    filter: (l) => l.property.type === "house",
    related: [
      "2-bedroom-houses-for-rent-cleveland-tn",
      "3-bedroom-houses-for-rent-cleveland-tn",
      "4-bedroom-houses-for-rent-cleveland-tn",
      "apartments-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "commercial-space-for-lease-cleveland-tn",
    label: "Commercial space for lease",
    h1: "Commercial Space for Lease in Cleveland, TN",
    title: "Commercial Space for Lease in Cleveland, TN",
    description:
      "Office, retail and other commercial space for lease in Cleveland, Tennessee: downtown, Keith Street and Inman Street. {count} commercial properties. Call (423) 472-4000.",
    intro: [
      "Jones Properties leases office, retail and other commercial space in Cleveland, Tennessee, including storefronts in historic downtown and buildings along Keith Street and Inman Street.",
      "We own these buildings, so you deal with the landlord directly. Tell us the size and kind of space your business needs and we will show you what is open.",
    ],
    noun: ["commercial property", "commercial properties"],
    group: "type",
    filter: (l) => l.property.type === "commercial",
    related: ["apartments-for-rent-cleveland-tn", "houses-for-rent-cleveland-tn"],
  },
  {
    slug: "available-rentals-cleveland-tn",
    label: "Available now",
    h1: "Rentals Available Now in Cleveland, TN",
    title: "Rentals Available Now in Cleveland, TN",
    description:
      "Apartments and houses you can rent right now in Cleveland, Tennessee. {count} properties with openings, updated from our leasing system. Call (423) 472-4000.",
    intro: [
      "These are the Jones Properties apartments and houses in Cleveland, Tennessee with an opening right now. The list comes straight from our leasing system, so when a home is rented it comes off this page.",
      "Rent, bedrooms and the date each home is ready are on its page. To see one, call the office and we will arrange a showing.",
    ],
    noun: ["property with an opening", "properties with openings"],
    group: "type",
    filter: (l) => l.availableCount > 0,
    related: [
      "apartments-for-rent-cleveland-tn",
      "houses-for-rent-cleveland-tn",
      "commercial-space-for-lease-cleveland-tn",
    ],
  },
  {
    slug: "1-bedroom-apartments-cleveland-tn",
    label: "1 bedroom apartments",
    h1: "1 Bedroom Apartments in Cleveland, TN",
    title: "1 Bedroom Apartments for Rent in Cleveland, TN",
    description:
      "One-bedroom apartments for rent in Cleveland, Tennessee, direct from the owner. {count} communities with one-bedroom floor plans. Call (423) 472-4000.",
    intro: [
      "One-bedroom apartments in Cleveland, Tennessee from Jones Properties. These communities have one-bedroom floor plans, several of them a short walk from Lee University and downtown.",
      "Open the community's page for photos, square footage and the current rent.",
    ],
    noun: ["community with one-bedroom apartments", "communities with one-bedroom apartments"],
    group: "bedrooms",
    filter: (l) => l.property.type === "apartment" && hasBeds(l, (b) => b === 1),
    related: [
      "2-bedroom-apartments-cleveland-tn",
      "apartments-for-rent-cleveland-tn",
      "rentals-near-lee-university-cleveland-tn",
    ],
  },
  {
    slug: "2-bedroom-apartments-cleveland-tn",
    label: "2 bedroom apartments",
    h1: "2 Bedroom Apartments in Cleveland, TN",
    title: "2 Bedroom Apartments for Rent in Cleveland, TN",
    description:
      "Two-bedroom apartments for rent in Cleveland, Tennessee, direct from the owner. {count} communities with two-bedroom floor plans. Call (423) 472-4000.",
    intro: [
      "Two-bedroom apartments are the most common floor plan we offer in Cleveland, Tennessee. The communities below all have them, in different parts of town and at different rents.",
      "Open the community's page for photos, square footage and the current rent.",
    ],
    noun: ["community with two-bedroom apartments", "communities with two-bedroom apartments"],
    group: "bedrooms",
    filter: (l) => l.property.type === "apartment" && hasBeds(l, (b) => b === 2),
    related: [
      "1-bedroom-apartments-cleveland-tn",
      "2-bedroom-houses-for-rent-cleveland-tn",
      "apartments-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "2-bedroom-houses-for-rent-cleveland-tn",
    label: "2 bedroom houses",
    h1: "2 Bedroom Houses for Rent in Cleveland, TN",
    title: "2 Bedroom Houses for Rent in Cleveland, TN",
    description:
      "Two-bedroom houses and duplexes for rent in Cleveland, Tennessee. {count} homes owned and looked after by Jones Properties. Call (423) 472-4000.",
    intro: [
      "Two-bedroom houses and duplexes for rent in Cleveland, Tennessee. A good fit when an apartment is too small and a large house is more than you need.",
      "Each home's page shows photos, baths, square footage and the rent when it is open.",
    ],
    noun: ["two-bedroom home", "two-bedroom homes"],
    group: "bedrooms",
    filter: (l) => l.property.type === "house" && hasBeds(l, (b) => b === 2),
    related: [
      "3-bedroom-houses-for-rent-cleveland-tn",
      "2-bedroom-apartments-cleveland-tn",
      "houses-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "3-bedroom-houses-for-rent-cleveland-tn",
    label: "3 bedroom houses",
    h1: "3 Bedroom Houses for Rent in Cleveland, TN",
    title: "3 Bedroom Houses for Rent in Cleveland, TN",
    description:
      "Three-bedroom houses for rent in Cleveland, Tennessee. {count} homes owned and looked after by Jones Properties. Photos and rent. Call (423) 472-4000.",
    intro: [
      "Three-bedroom houses for rent in Cleveland, Tennessee, in established neighborhoods across the city and Bradley County.",
      "Each home's page shows photos, baths, square footage and the rent when it is open.",
    ],
    noun: ["three-bedroom house", "three-bedroom houses"],
    group: "bedrooms",
    filter: (l) => l.property.type === "house" && hasBeds(l, (b) => b === 3),
    related: [
      "2-bedroom-houses-for-rent-cleveland-tn",
      "4-bedroom-houses-for-rent-cleveland-tn",
      "houses-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "4-bedroom-houses-for-rent-cleveland-tn",
    label: "4+ bedroom houses",
    h1: "4 Bedroom Houses for Rent in Cleveland, TN",
    title: "4 Bedroom Houses for Rent in Cleveland, TN",
    description:
      "Large houses for rent in Cleveland, Tennessee with four bedrooms or more. {count} homes owned and looked after by Jones Properties. Call (423) 472-4000.",
    intro: [
      "Need room for a big household? These are the Jones Properties houses in Cleveland, Tennessee with four bedrooms or more.",
      "Each home's page shows photos, baths, square footage and the rent when it is open.",
    ],
    noun: ["house with four or more bedrooms", "houses with four or more bedrooms"],
    group: "bedrooms",
    filter: (l) => l.property.type === "house" && hasBeds(l, (b) => b >= 4),
    related: ["3-bedroom-houses-for-rent-cleveland-tn", "houses-for-rent-cleveland-tn"],
  },
  {
    slug: "rentals-near-lee-university-cleveland-tn",
    label: "Near Lee University",
    h1: "Apartments and Houses near Lee University",
    title: "Rentals near Lee University, Cleveland, TN",
    description:
      "{count} apartments and houses for rent within a mile of Lee University in Cleveland, Tennessee, some a few minutes' walk from campus. Call (423) 472-4000.",
    intro: [
      "Every apartment and house on this page is within one mile of Lee University in Cleveland, Tennessee, measured in a straight line from campus. The closest are on Centenary Avenue, a few minutes' walk from class.",
      "The distance from campus is shown on each listing, nearest first.",
    ],
    noun: ["rental within a mile of campus", "rentals within a mile of campus"],
    group: "area",
    filter: (l) => {
      if (!isHome(l)) return false;
      const miles = milesFromLee(l);
      return miles !== null && miles <= 1;
    },
    related: [
      "homes-for-rent-37311-cleveland-tn",
      "1-bedroom-apartments-cleveland-tn",
      "apartments-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "homes-for-rent-37311-cleveland-tn",
    label: "ZIP code 37311",
    h1: "Homes for Rent in Cleveland, TN 37311",
    title: "Homes for Rent in 37311, Cleveland, TN",
    description:
      "{count} apartments and houses for rent in ZIP code 37311: downtown Cleveland, the Lee University area and the south and west sides. Call (423) 472-4000.",
    intro: [
      "ZIP code 37311 covers downtown Cleveland, the Lee University area and much of the south and west sides of the city. Most Jones Properties rentals are here.",
      "Apartments and houses are listed together below. Open a listing for photos, bedrooms and current rent.",
    ],
    noun: ["rental in 37311", "rentals in 37311"],
    group: "area",
    filter: (l) => isHome(l) && l.property.zip === "37311",
    related: [
      "homes-for-rent-37312-cleveland-tn",
      "rentals-near-lee-university-cleveland-tn",
      "houses-for-rent-cleveland-tn",
    ],
  },
  {
    slug: "homes-for-rent-37312-cleveland-tn",
    label: "ZIP code 37312",
    h1: "Homes for Rent in Cleveland, TN 37312",
    title: "Homes for Rent in 37312, Cleveland, TN",
    description:
      "{count} apartments and houses for rent in ZIP code 37312, the north side of Cleveland, Tennessee. Photos, rent and availability. Call (423) 472-4000.",
    intro: [
      "ZIP code 37312 is the north side of Cleveland, Tennessee, toward Paul Huff Parkway and Interstate 75.",
      "Apartments and houses are listed together below. Open a listing for photos, bedrooms and current rent.",
    ],
    noun: ["rental in 37312", "rentals in 37312"],
    group: "area",
    filter: (l) => isHome(l) && l.property.zip === "37312",
    related: [
      "homes-for-rent-37311-cleveland-tn",
      "apartments-for-rent-cleveland-tn",
      "houses-for-rent-cleveland-tn",
    ],
  },
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return landingPages.find((p) => p.slug === slug);
}

/** Old Shopify collection addresses and where each one goes now. */
export const collectionRedirects: Record<string, string> = {
  apartments: "/apartments-for-rent-cleveland-tn",
  houses: "/houses-for-rent-cleveland-tn",
  commercial: "/commercial-space-for-lease-cleveland-tn",
  available: "/available-rentals-cleveland-tn",
  "historic-downtown": "/homes-for-rent-37311-cleveland-tn",
  "the-northside": "/homes-for-rent-37312-cleveland-tn",
  "keith-street-area": "/commercial-space-for-lease-cleveland-tn",
};

/** Old Shopify page addresses and where each one goes now. */
export const pageRedirects: Record<string, string> = {
  "we-buy-houses": "/we-buy-houses",
  "sell-your-home-fast": "/we-buy-houses",
  development: "/development",
  "capital-investment": "/capital-investment",
  "about-jones-properties": "/about",
  "growing-in-the-southeast": "/about",
  "cleveland-tennessee": "/about",
  "modern-living": "/properties",
  "featured-community": "/apartments-for-rent-cleveland-tn",
  property: "/properties",
  "historic-downtown": "/homes-for-rent-37311-cleveland-tn",
  "clevelands-northside": "/homes-for-rent-37312-cleveland-tn",
  "keith-street-ara": "/commercial-space-for-lease-cleveland-tn",
  "northwest-georgetown-area": "/apartments-for-rent-cleveland-tn",
  faq: "/contact",
  "pay-online": "/tenant-portal",
  "bank-transfer": "/tenant-portal",
  maintenance: "/tenant-portal",
  "thank-you": "/",
};
