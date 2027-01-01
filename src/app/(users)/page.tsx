import type { Metadata, ResolvingMetadata } from "next";
import HeroSection from "@/components/heroSection";
import GiftsSection from "@/components/giftsSection";
import AboutSection from "@/components/aboutSection";
import ReviewsSection from "@/components/home/reviewsSection";
import { SITE_NAME } from "@/lib/site";

// Page metadata (REQ-SITE-012). A page's openGraph replaces the parent's object,
// so the site name, type and preview image are set again. The OG title and
// description are left out: Next fills them from the site-wide defaults.
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const previous = await parent;

  return {
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: "/",
      images: previous.openGraph?.images,
    },
  };
}

export default function Home() {
  return (
    <main>
      <HeroSection />
      <GiftsSection />
      <AboutSection />
      <ReviewsSection />
    </main>
  );
}
