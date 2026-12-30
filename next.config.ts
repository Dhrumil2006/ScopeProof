import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  devIndicators: false,
  experimental: {
    optimizePackageImports: ["framer-motion"],
    turbopackLazyDynamicImports: true,
    turbopackLazyDynamicImportsSSR: true,
  },
};

export default nextConfig;