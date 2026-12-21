// Salas con rakeback ATR para los CTAs del trainer. Se leen del mismo
// WordPress que usa atrpoker.com (custom post type "sala" + ACF).
import "server-only";

const WP_URL = (process.env.WORDPRESS_URL ?? "https://atr.academy").replace(/\/$/, "");

export type SalaCTA = {
  slug: string;
  nombre: string;
  logo: { url: string; ancho: number; alto: number } | null;
  rakeback: string;
  bonificacion: string;
};

type LogoWP = number | { url?: string; width?: number; height?: number } | false | undefined;

type WPSala = {
  slug: string;
  title?: { rendered?: string };
  acf?: {
    nombre_de_la_sala_?: string;
    logo_entero?: LogoWP;
    rakeback?: string | number;
    bonificacion?: string;
    link_de_afiliado?: string;
    estado?: string;
  };
};

type WPMedia = { source_url: string; media_details?: { width?: number; height?: number } };

const limpiar = (html: string): string =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/&#?\w+;/g, " ")
    .trim();

const resolverLogo = async (logo: LogoWP): Promise<SalaCTA["logo"]> => {
  if (logo && typeof logo === "object" && logo.url) {
    return { url: logo.url, ancho: logo.width ?? 240, alto: logo.height ?? 80 };
  }
  if (typeof logo === "number" && logo > 0) {
    try {
      const res = await fetch(`${WP_URL}/wp-json/wp/v2/media/${logo}?_fields=source_url,media_details`, {
        next: { revalidate: 86400 },
      });
      if (!res.ok) return null;
      const m = (await res.json()) as WPMedia;
      return { url: m.source_url, ancho: m.media_details?.width ?? 240, alto: m.media_details?.height ?? 80 };
    } catch {
      return null;
    }
  }
  return null;
};

/**
 * Salas publicadas, activas y con link de afiliado. Si WordPress falla,
 * devuelve [] y el trainer simplemente no muestra CTAs.
 */
export const obtenerSalasCTA = async (): Promise<SalaCTA[]> => {
  try {
    const res = await fetch(
      `${WP_URL}/wp-json/wp/v2/sala?per_page=50&status=publish&_fields=slug,title,acf`,
      { next: { revalidate: 3600, tags: ["salas"] } },
    );
    if (!res.ok) return [];
    const salas = (await res.json()) as WPSala[];
    const utiles = salas.filter(
      (s) => s.acf?.link_de_afiliado && (!s.acf.estado || s.acf.estado === "activa") && s.acf.rakeback,
    );
    return await Promise.all(
      utiles.map(async (s) => ({
        slug: s.slug,
        nombre: limpiar(s.acf?.nombre_de_la_sala_ || s.title?.rendered || s.slug),
        logo: await resolverLogo(s.acf?.logo_entero),
        rakeback: limpiar(String(s.acf?.rakeback ?? "")),
        bonificacion: limpiar(s.acf?.bonificacion ?? ""),
      })),
    );
  } catch {
    return [];
  }
};
