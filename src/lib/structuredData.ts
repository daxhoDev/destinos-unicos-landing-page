import { BUSINESS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Gift } from "@/types";

// schema.org structured data of the public site (REQ-SITE-013, REQ-SITE-014).

export type JsonLdData = Record<string, unknown>;

// Serialises structured data for a <script type="application/ld+json">.
// "<" is escaped so that no value (e.g. a gift name) can close the script tag.
export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function getBusinessJsonLd(): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    image: `${SITE_URL}/opengraph-image`,
    telephone: BUSINESS.telephone,
    email: BUSINESS.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.streetAddress,
      addressLocality: BUSINESS.addressLocality,
      addressRegion: BUSINESS.addressRegion,
      addressCountry: BUSINESS.addressCountry,
    },
    areaServed: BUSINESS.areaServed,
    sameAs: [...BUSINESS.sameAs],
  };
}

export function getGiftListJsonLd(gifts: Gift[]): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: gifts.map((gift, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: gift.name,
        description: gift.description,
        ...(gift.imageUrl ? { image: gift.imageUrl } : {}),
        offers: {
          "@type": "Offer",
          price: gift.price,
          priceCurrency: "CUP",
          url: `${SITE_URL}/catalog`,
        },
      },
    })),
  };
}
