import type { MetadataRoute } from "next";

// Mientras el trainer no esté autorizado públicamente, se bloquea a todos los
// buscadores. Ver next.config.ts (TRAINER_INDEXABLE).
export default function robots(): MetadataRoute.Robots {
  if (process.env.TRAINER_INDEXABLE === "true") {
    return { rules: [{ userAgent: "*", allow: "/" }] };
  }
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
