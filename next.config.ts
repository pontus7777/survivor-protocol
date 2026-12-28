import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Survivors used to be picked with /survivors?s=loader.
  redirects: async () => [
    {
      source: "/survivors",
      has: [{ type: "query", key: "s", value: "(?<slug>[a-z-]+)" }],
      destination: "/survivors/:slug",
      permanent: true,
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
