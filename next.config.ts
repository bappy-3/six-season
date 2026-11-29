import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // All imagery is local in /public, so no remote patterns are needed.
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
  },
  turbopack: { root: __dirname },
};

export default nextConfig;
