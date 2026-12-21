import type { NextConfig } from "next";

/**
 * Mientras el trainer no esté autorizado públicamente, TODAS las respuestas
 * llevan X-Robots-Tag: noindex. Para habilitar la indexación en el futuro,
 * poner TRAINER_INDEXABLE=true en las variables de entorno del hosting.
 */
const indexable = process.env.TRAINER_INDEXABLE === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // El repo tiene dos apps (la raíz y esta). Sin esto Next toma la raíz como
  // proyecto y el servidor "standalone" que usa Hostinger queda en otra carpeta.
  outputFileTracingRoot: process.cwd(),
  // Los rangos se leen de disco también en runtime (revalidación cada 1 h).
  outputFileTracingIncludes: { "/*": ["./rangos/*.txt"] },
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
