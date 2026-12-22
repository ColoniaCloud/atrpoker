// Datos públicos de las clases de la escuela (título, miniatura, duración).
// El video en sí se mira en atrpoker.com con la cuenta de siempre: acá nunca se
// lee ni se expone su identificador.
import "server-only";
import { SLUGS_VIDEOS, type Video } from "./videos-situacion";

const WP_URL = (process.env.WORDPRESS_URL ?? "https://atr.academy").replace(/\/$/, "");

type WPPost = {
  slug: string;
  title?: { rendered?: string };
  acf?: { duracion_de_la_clase?: string; duracion_del_video?: string; coach?: string[] | string } | [];
  _embedded?: { "wp:featuredmedia"?: { source_url?: string; media_details?: { sizes?: { medium?: { source_url?: string } } } }[] };
};

const ENTIDADES: Record<string, string> = { "&amp;": "&", "&#8211;": "–", "&#8217;": "’", "&#038;": "&", "&quot;": '"' };

/** Las clases más viejas están cargadas en mayúsculas o con separadores: se normalizan para leerlas en una columna angosta. */
const limpiarTitulo = (html: string): string => {
  const t = html
    .replace(/<[^>]*>/g, "")
    .replace(/&#?\w+;/g, (e) => ENTIDADES[e] ?? " ")
    .replace(/\uFFFC/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const legible = t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t;
  return legible
    .replace(/\s*\|\s*/g, ": ")
    .replace(/\bOPP\b/g, "OOP")
    .replace(/revisi[oó]n grupal\s*[–-]?\s*(coach)?\s*/i, "Revisión: ")
    .replace(/\bdef\. de bb/i, "Defensa de BB")
    .replace(/\b(sb|bb|sqz|ip|oop|srp)\b/gi, (x) => x.toUpperCase())
    .replace(/straussj/gi, "StraussJ")
    .replace(/bluegh[o0]st/gi, "BlueGhost")
    .replace(/piaggesi/gi, "Piaggesi")
    .replace(/\s*coach (?=BlueGhost|Piaggesi)/gi, ", ")
    .replace(/: (\p{Ll})/gu, (x) => x.toUpperCase());
};

const aVideo = (p: WPPost): Video => {
  const acf = Array.isArray(p.acf) ? {} : (p.acf ?? {});
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  return {
    slug: p.slug,
    titulo: limpiarTitulo(p.title?.rendered ?? p.slug),
    duracion: acf.duracion_de_la_clase || acf.duracion_del_video || null,
    coach: (Array.isArray(acf.coach) ? acf.coach[0] : acf.coach) || null,
    miniatura: media?.media_details?.sizes?.medium?.source_url ?? media?.source_url ?? null,
  };
};

/** Clases que recomienda el trainer, por slug. Si WordPress falla, devuelve {} y la columna no se muestra. */
export const obtenerVideos = async (): Promise<Record<string, Video>> => {
  try {
    const q = new URLSearchParams({ slug: SLUGS_VIDEOS.join(","), per_page: "100", status: "publish", _embed: "wp:featuredmedia", _fields: "slug,title,acf,_links,_embedded" });
    const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?${q}`, { next: { revalidate: 3600, tags: ["posts"] } });
    if (!res.ok) return {};
    return Object.fromEntries(((await res.json()) as WPPost[]).map((p) => [p.slug, aVideo(p)]));
  } catch {
    return {};
  }
};
