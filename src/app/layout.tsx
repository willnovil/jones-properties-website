import type { Metadata } from "next";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import JsonLd from "../components/seo/JsonLd";
import { OFFICE, SITE_URL } from "../lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Jones Properties | Apartments & Houses for Rent in Cleveland, TN",
    template: "%s | Jones Properties",
  },
  description:
    "Apartments, houses and commercial space for rent in Cleveland, Tennessee, direct from a local owner. See photos, rent and what is open now. Call (423) 472-4000.",
  openGraph: {
    title: "Jones Properties | Live in Cleveland, TN",
    description:
      "500+ apartments, houses & commercial spaces for rent. Call (423) 472-4000",
    url: SITE_URL,
    siteName: "Jones Properties",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jones Properties | Live in Cleveland, TN",
    description:
      "500+ apartments, houses & commercial spaces for rent. Call (423) 472-4000",
  },
};

// The business itself. Sent to Google on every page, so the name, address and
// phone here must match the Google Business listing exactly.
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": `${SITE_URL}/#business`,
  name: OFFICE.name,
  description:
    "Locally owned apartments, houses and commercial space for rent in Cleveland, Tennessee.",
  url: SITE_URL,
  image: `${SITE_URL}/opengraph-image`,
  telephone: OFFICE.phoneTel,
  email: OFFICE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: OFFICE.street,
    addressLocality: OFFICE.city,
    addressRegion: OFFICE.state,
    postalCode: OFFICE.zip,
    addressCountry: "US",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "17:00",
  },
  areaServed: [
    {
      "@type": "City",
      name: "Cleveland",
      containedInPlace: { "@type": "State", name: "Tennessee" },
    },
    { "@type": "AdministrativeArea", name: "Bradley County, Tennessee" },
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: OFFICE.name,
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#business` },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <JsonLd data={businessJsonLd} />
        <JsonLd data={websiteJsonLd} />
      </head>
      <body className="antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
