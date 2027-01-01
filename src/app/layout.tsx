import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "@/styles/globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-poppins",
});

const DEFAULT_TITLE =
  "Destinos Únicos — Regalos y Experiencias Personalizadas en Holguín";
const DEFAULT_DESCRIPTION =
  "Regalos originales y experiencias personalizadas para sorprender a quienes más quieres. Envíos en Holguín, Cuba.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Destinos Únicos",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "regalos Holguín",
    "regalos personalizados",
    "regalos originales Cuba",
    "experiencias personalizadas",
    "regalos románticos",
    "regalos de cumpleaños",
    "regalos para fechas especiales",
    "sorpresas Holguín",
    "Destinos Únicos",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={poppins.variable}>
      <body className="bg-white min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
