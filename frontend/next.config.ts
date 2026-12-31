import type { NextConfig } from "next";

const LOCAL_API = "http://127.0.0.1:8010";
const apiOrigin =
  process.env.API_ORIGIN ?? (process.env.NODE_ENV === "development" ? LOCAL_API : undefined);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return apiOrigin ? [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }] : [];
  },
};

export default nextConfig;
