import type { NextConfig } from "next";

/**
 * Mientras el trainer no esté autorizado públicamente, TODAS las respuestas
 * llevan X-Robots-Tag: noindex. Para habilitar la indexación en el futuro,
 * poner TRAINER_INDEXABLE=true en las variables de entorno del hosting.
 */
const indexable = process.env.TRAINER_INDEXABLE === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    if (indexable) return [];
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
};

export default nextConfig;
