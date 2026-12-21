// Enlaces del trainer hacia atrpoker.com con UTM para medir conversiones.
// utm_source=entrenamientodecash · utm_medium=trainer · utm_campaign=<ubicación del CTA>

export type UbicacionCTA = "inicio" | "sesion" | "estadisticas";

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
