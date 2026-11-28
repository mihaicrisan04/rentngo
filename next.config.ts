import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { permanentRedirects } from "./lib/seo-redirects";

const withNextIntl = createNextIntlPlugin("./i18n.ts");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["desktop.tail2362eb.ts.net"],
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "date-fns"],
  },
  typescript: {
    // Optionally ignore TypeScript errors during builds
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname:
          process.env.NEXT_PUBLIC_CONVEX_URL?.replace("https://", "").replace(
            "http://",
            "",
          ) ?? "ceaseless-trout-193.convex.cloud",
        port: "",
        pathname: "/api/storage/**",
      },
    ],
  },
  // Permanent so search engines move old rankings over; the middleware
  // would only answer these URLs with a temporary 307 or a 404.
  async redirects() {
    return permanentRedirects();
  },
};

export default withNextIntl(nextConfig);
