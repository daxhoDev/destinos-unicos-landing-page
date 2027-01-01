import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_SLOGAN } from "@/lib/site";

// Social preview image (REQ-CORE-005). Poppins Bold (title) and Regular (rest)
// are read from the local file system; nothing is fetched over the network.

export const alt =
  "Destinos Únicos — Regalos y experiencias que dejan huella en Holguín, Cuba";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONTS_DIR = join(process.cwd(), "src/assets/fonts");

export default async function OpengraphImage() {
  const [poppinsBold, poppinsRegular] = await Promise.all([
    readFile(join(FONTS_DIR, "Poppins-Bold.ttf")),
    readFile(join(FONTS_DIR, "Poppins-Regular.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          color: "#ffffff",
          fontFamily: "Poppins",
          fontWeight: 400,
          background:
            "linear-gradient(135deg, #1e3a5f 0%, #3b82f6 40%, #f472b6 100%)",
          padding: "60px",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.1 }}>
          {SITE_NAME}
        </div>
        <div style={{ fontSize: 44, marginTop: 28, lineHeight: 1.3 }}>
          {SITE_SLOGAN}
        </div>
        <div style={{ fontSize: 32, marginTop: 36, opacity: 0.9 }}>
          Holguín, Cuba
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: poppinsBold, style: "normal", weight: 700 },
        { name: "Poppins", data: poppinsRegular, style: "normal", weight: 400 },
      ],
    },
  );
}
