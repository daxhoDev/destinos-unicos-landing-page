import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  experimental: {
    serverActions: {
      // Allows product images up to 5 MB plus the other form fields.
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
