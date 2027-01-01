import type { Metadata, ResolvingMetadata } from "next";
import GiftsMenu from "@/components/catalog/giftsMenu";
import JsonLd from "@/components/jsonLd";
import { getGifts } from "@/lib/queries/getGifts";
import { SITE_NAME } from "@/lib/site";
import { getGiftListJsonLd } from "@/lib/structuredData";

const CATALOG_TITLE = "Catálogo de Regalos";
const CATALOG_SOCIAL_TITLE = `${CATALOG_TITLE} | ${SITE_NAME}`;
const CATALOG_DESCRIPTION =
  "Explora nuestro catálogo de regalos románticos, de cumpleaños y para fechas especiales. Envíos en Holguín, Cuba. Encarga por WhatsApp.";

// Page metadata (REQ-SITE-012). A page's openGraph and twitter replace the
// parent's objects, so the site name, type, card and preview image are set again.
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const previous = await parent;

  return {
    title: CATALOG_TITLE,
    description: CATALOG_DESCRIPTION,
    alternates: { canonical: "/catalog" },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: CATALOG_SOCIAL_TITLE,
      description: CATALOG_DESCRIPTION,
      url: "/catalog",
      images: previous.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title: CATALOG_SOCIAL_TITLE,
      description: CATALOG_DESCRIPTION,
      images: previous.twitter?.images,
    },
  };
}

export default async function Catalog() {
  const gifts = await getGifts();

  return (
    <>
      <section className="pt-24 pb-16 px-4 min-h-[80vh] bg-gradient-to-b from-brand-blue-pale to-white flex flex-col items-center">
        <span className="text-4xl mb-2 block" aria-hidden="true">
          🎁
        </span>
        <h1 className="font-heading text-brand-blue-dark mb-3 text-3xl md:text-4xl font-bold text-center">
          Catálogo de Regalos
        </h1>
        <p className="text-brand-blue-dark/60 text-base md:text-lg mb-10 max-w-lg mx-auto text-center">
          Explora nuestra colección completa de regalos y experiencias
        </p>
        <GiftsMenu gifts={gifts} />
        <div className="mt-12 text-center">
          <p className="text-gray-500 mb-2">¿Buscas algo diferente?</p>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://wa.me/+5359573660?text=Hola,%20me%20gustaría%20encargar%20un%20regalo%20personalizado!"
            className="text-brand-pink font-semibold"
          >
            ¡Contáctanos para opciones personalizadas!{" "}
            <span aria-hidden="true">💬</span>
          </a>
        </div>
      </section>
      {gifts.length > 0 && <JsonLd data={getGiftListJsonLd(gifts)} />}
    </>
  );
}
