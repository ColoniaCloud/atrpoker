// Enlaces del trainer hacia atrpoker.com con UTM para medir conversiones.
// utm_source=entrenamientodecash · utm_medium=trainer · utm_campaign=<ubicación del CTA>

export type UbicacionCTA = "inicio" | "sesion" | "estadisticas" | "mesa";

const SITIO = (process.env.NEXT_PUBLIC_SITIO_PRINCIPAL ?? "https://atrpoker.com").replace(/\/$/, "");

export const urlSala = (slug: string, ubicacion: UbicacionCTA, nivel?: string): string => {
  const p = new URLSearchParams({
    utm_source: "entrenamientodecash",
    utm_medium: "trainer",
    utm_campaign: ubicacion,
    utm_content: nivel ? `${slug}-${nivel}` : slug,
  });
  return `${SITIO}/salas/${encodeURIComponent(slug)}?${p}`;
};

/** Página de una clase de la escuela en atrpoker.com (pide iniciar sesión para ver el video). */
export const urlClase = (slug: string, situacion: string): string => {
  const p = new URLSearchParams({
    utm_source: "entrenamientodecash",
    utm_medium: "trainer",
    utm_campaign: "clases",
    utm_content: situacion,
  });
  return `${SITIO}/blog/${encodeURIComponent(slug)}?${p}`;
};
