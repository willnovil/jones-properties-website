import type { PropertyListing } from "./types";
import { slugify, formatCurrency } from "./utils";

/* ---------- Property addresses ---------- */

/** "321/323 17th Street" -> "321-323 17th Street" so the slash survives slugify. */
function clean(text: string): string {
  return text.replace(/[\/&]/g, "-").replace(/\./g, "").replace(/\s+/g, " ").trim();
}

function baseSlug(listing: PropertyListing): string {
  const { propertyName, address, city, state } = listing.property;
  const name = clean(propertyName);
  const addr = clean(address);
  const sameThing =
    slugify(name) === slugify(addr) ||
    slugify(name).startsWith(slugify(addr)) ||
    slugify(addr).startsWith(slugify(name));
  const label = sameThing ? (addr.length >= name.length ? addr : name) : `${name} ${addr}`;
  return slugify(`${label} ${city || "Cleveland"} ${state || "TN"}`);
}

/**
 * Gives every listing a readable, stable address such as
 * "stratford-arms-900-stratford-circle-cleveland-tn". Two listings that would
 * share an address get their ID added so neither moves when the other changes.
 */
export function assignSlugs(listings: PropertyListing[]): PropertyListing[] {
  const counts = new Map<string, number>();
  for (const l of listings) {
    const s = baseSlug(l);
    counts.set(s, (counts.get(s) || 0) + 1);
  }
  for (const l of listings) {
    const s = baseSlug(l);
    l.property.slug = (counts.get(s) || 0) > 1 ? `${s}-${slugify(l.property.propertyId)}` : s;
  }
  return listings;
}

export function propertyPath(listing: PropertyListing): string {
  return `/properties/${listing.property.slug || listing.property.propertyId}`;
}

/* ---------- Facts about a listing ---------- */

export function bedsOf(listing: PropertyListing): number[] {
  const set = new Set<number>();
  listing.floorPlans.forEach((fp) => set.add(fp.beds));
  listing.availableUnits.forEach((u) => set.add(u.beds));
  return Array.from(set).sort((a, b) => a - b);
}

export function bathsOf(listing: PropertyListing): number[] {
  const set = new Set<number>();
  listing.floorPlans.forEach((fp) => set.add(fp.baths));
  return Array.from(set).sort((a, b) => a - b);
}

export function sqftOf(listing: PropertyListing): { min: number; max: number } | null {
  const all = [
    ...listing.floorPlans.flatMap((fp) => [fp.sqftRange?.min || 0, fp.sqftRange?.max || 0, fp.sqft]),
    ...listing.availableUnits.map((u) => u.sqft),
  ].filter((n) => n > 0);
  if (all.length === 0) return null;
  return { min: Math.min(...all), max: Math.max(...all) };
}

export function bedsLabel(beds: number[]): string {
  if (beds.length === 0) return "";
  const one = (b: number) => (b === 0 ? "Studio" : `${b} Bedroom`);
  if (beds.length === 1) return one(beds[0]);
  const lo = beds[0] === 0 ? "Studio" : String(beds[0]);
  return `${lo} to ${beds[beds.length - 1]} Bedroom`;
}

export function typeNoun(type: string): string {
  if (type === "apartment") return "Apartment";
  if (type === "house") return "House";
  return "Commercial Space";
}

/** "900 Stratford Circle, Cleveland, TN 37312" */
export function fullAddress(listing: PropertyListing): string {
  const { address, city, state, zip } = listing.property;
  return `${address}, ${city}, ${state}${zip ? ` ${zip}` : ""}`;
}

export function hasStreetNumber(address: string): boolean {
  return /^\s*\d/.test(address);
}

/** Cut text at a word boundary so a description fits in a search result. */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const stop = cut.lastIndexOf(" ");
  return `${cut.slice(0, stop > 80 ? stop : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}

/** Rent figures for a group of listings, from the live feed. Null when none is priced. */
export function rentStats(listings: PropertyListing[]): { min: number; max: number } | null {
  const rents = listings.flatMap((l) => [l.minRent, l.maxRent]).filter((r) => r > 0);
  if (rents.length === 0) return null;
  return { min: Math.min(...rents), max: Math.max(...rents) };
}

export function rentRangeText(stats: { min: number; max: number }): string {
  return stats.min === stats.max
    ? formatCurrency(stats.min)
    : `${formatCurrency(stats.min)} to ${formatCurrency(stats.max)}`;
}

/* ---------- Distance ---------- */

/** Lee University, 1120 North Ocoee Street, Cleveland. */
export const LEE_UNIVERSITY = { lat: 35.1664, lng: -84.8713 };

export function milesBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

export function milesFromLee(listing: PropertyListing): number | null {
  const { latitude, longitude } = listing.property;
  if (!latitude || !longitude) return null;
  return milesBetween(LEE_UNIVERSITY.lat, LEE_UNIVERSITY.lng, latitude, longitude);
}

/** Available first, then by name: the same order the main list uses. */
export function sortListings(listings: PropertyListing[]): PropertyListing[] {
  return [...listings].sort((a, b) => {
    const av = (b.availableCount > 0 ? 1 : 0) - (a.availableCount > 0 ? 1 : 0);
    if (av !== 0) return av;
    return a.property.propertyName.localeCompare(b.property.propertyName, "en", { numeric: true });
  });
}

/* ---------- Matching addresses ---------- */

/** "1208 Fairway Dr SW" -> "1208 fairway". Used to match old addresses to listings. */
export function addressKey(address: string): string {
  const m = address
    .toLowerCase()
    .replace(/[.,#]/g, " ")
    .match(/^\s*(\d+)[a-z]?(?:\s*[-/]\s*\d+[a-z]?)?\s+([a-z0-9]+)/);
  if (!m) return "";
  return `${m[1]} ${m[2]}`;
}
