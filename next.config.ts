import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Admin "Sources" was renamed "Companies" (2026-11-29): keep old bookmarks and emailed links working
  async redirects() {
    return [{ source: "/admin/sources", destination: "/admin/companies", permanent: true }];
  },
  experimental: {
    // Room for a resume upload (max 4 MB) plus the form fields.
    serverActions: { bodySizeLimit: "5mb" },
  },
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
