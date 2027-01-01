import Footer from "@/components/footer";
import JsonLd from "@/components/jsonLd";
import Navbar from "@/components/navbar";
import { getBusinessJsonLd } from "@/lib/structuredData";

export default function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <JsonLd data={getBusinessJsonLd()} />
    </>
  );
}
