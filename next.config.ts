import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    middlewareClientMaxBodySize: "128mb",
    serverActions: {
      bodySizeLimit: "128mb"
    }
  },
  images: {
    remotePatterns: []
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }

    return config;
  }
};

export default nextConfig;
