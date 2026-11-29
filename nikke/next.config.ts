import type { NextConfig } from "next";

const assetPrefix = process.env.NEXT_PUBLIC_ASSET_PREFIX ?? (process.env.NODE_ENV === "production" ? "/Wuthering-Waves/nikke" : "");

const nextConfig: NextConfig = {
  output: "export",
  assetPrefix: assetPrefix || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
