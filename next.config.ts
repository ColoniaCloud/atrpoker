import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El build pre-renderiza ~160 páginas que leen de WordPress. Un solo proceso
  // comparte la caché de fetch y, de a 4 páginas, no satura el hosting.
  experimental: {
    staticGenerationMinPagesPerWorker: 1000,
    staticGenerationMaxConcurrency: 4,
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: process.env.WORDPRESS_HOSTNAME || "atr.academy",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "secure.gravatar.com",
      },
    ],
  },
};

export default nextConfig;
