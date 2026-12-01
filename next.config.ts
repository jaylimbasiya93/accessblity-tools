import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Allow pdfjs-dist worker & canvas optional dependency to bundle cleanly
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
