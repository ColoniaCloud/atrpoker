import type {
  WPPost,
  WPSala,
  SalaACF,
  WPCoach,
  WPCategory,
  WPMedia,
  WPUser,
  WPJWTResponse,
  WPRegisterPayload,
  WPRegisterResponse,
  WPRegisterError,
  PaginatedResponse,
  Progreso,
} from "./types";
import { CATEGORY_SLUGS } from "./types";

const WP_URL = process.env.WORDPRESS_URL || "https://atr.academy";
const API_BASE = `${WP_URL}/wp-json/wp/v2`;

// ─── Fetch helper ─────────────────────────────────────────────────────────────

function wpAuthHeader(): Record<string, string> {
  const user = process.env.WP_APP_USER;
  const pass = process.env.WP_APP_PASSWORD;
  if (!user || !pass) return {};
  const token = Buffer.from(`${user}:${pass}`).toString("base64");
  return { Authorization: `Basic ${token}` };
}

type WPReadInit = RequestInit & {
  next?: { revalidate?: number; tags?: string[] };
};

// Durante `next build` se piden decenas de páginas seguidas a WordPress y el
// hosting puede contestar 429/5xx por saturación. Reintentamos con espera para
// no publicar páginas sin datos. En runtime no se reintenta: ISR ya sirve la
// versión anterior y no queremos demorar la respuesta.
const BUILD_RETRY_DELAYS_MS =
  process.env.NEXT_PHASE === "phase-production-build" ? [1000, 3000, 8000] : [];

/** GET a WordPress. Los reintentos llevan `signal` porque React deduplica los
 *  fetch idénticos de un mismo render y devolvería la respuesta fallida. */
async function wpRead(url: string, init?: WPReadInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const delay = BUILD_RETRY_DELAYS_MS[attempt];
    try {
      const res = await fetch(
        url,
        attempt === 0 ? init : { ...init, signal: AbortSignal.timeout(30_000) }
      );
      const saturated = res.status === 429 || res.status >= 500;
      if (!saturated || delay === undefined) return res;
    } catch (err) {
      if (delay === undefined) throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

async function wpFetch<T>(path: string, options?: WPReadInit): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await wpRead(url, {
    headers: { "Content-Type": "application/json", ...wpAuthHeader() },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`WP API error: ${res.status} ${res.statusText} — ${url}`);
  }

  return res.json() as Promise<T>;
}

// ─── Posts (Entradas) ────────────────────────────────────────────────────────

export async function getPosts({
  page = 1,
  perPage = 10,
  categoryId,
  categoryIds,
  categorySlug,
  search,
}: {
  page?: number;
  perPage?: number;
  categoryId?: number;
  categoryIds?: number[];
  categorySlug?: string;
  search?: string;
} = {}): Promise<PaginatedResponse<WPPost>> {
  const params = new URLSearchParams({
    _embed: "1",
    page: String(page),
    per_page: String(perPage),
    status: "publish",
  });

  if (categoryIds && categoryIds.length > 0) {
    params.set("categories", categoryIds.join(","));
  } else if (categoryId) {
    params.set("categories", String(categoryId));
  }
  if (search) params.set("search", search);

  // Si se pasa slug de categoría, primero resolvemos el ID
  if (categorySlug && !categoryId && !categoryIds) {
    const cat = await getCategoryBySlug(categorySlug);
    if (cat) params.set("categories", String(cat.id));
  }

  const url = `/posts?${params}`;
  const fullUrl = `${API_BASE}${url}`;

  try {
    const res = await wpRead(fullUrl, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 300, tags: ["posts"] },
    });

    if (!res.ok) {
      console.error(`[getPosts] WP API error: ${res.status} ${res.statusText}`);
      return { items: [], total: 0, totalPages: 0, page, perPage };
    }

    const items = (await res.json()) as WPPost[];
    const total = Number(res.headers.get("X-WP-Total") ?? 0);
    const totalPages = Number(res.headers.get("X-WP-TotalPages") ?? 1);

    return { items, total, totalPages, page, perPage };
  } catch (err) {
    console.error("[getPosts] Failed to fetch posts:", err);
    return { items: [], total: 0, totalPages: 0, page, perPage };
  }
}

export async function getPostBySlug(slug: string): Promise<WPPost | null> {
  try {
    const posts = await wpFetch<WPPost[]>(
      `/posts?slug=${encodeURIComponent(slug)}&_embed=1&status=publish`,
      { next: { revalidate: 3600, tags: [`post-${slug}`] } }
    );
    return posts[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPostSlugs(): Promise<string[]> {
  try {
    const posts = await wpFetch<{ slug: string }[]>(
      `/posts?per_page=100&status=publish&_fields=slug`,
      { next: { revalidate: 3600 } }
    );
    return posts.map((p) => p.slug);
  } catch (err) {
    console.warn("[getPostSlugs] Failed to fetch post slugs:", err);
    return [];
  }
}

// ─── Categorías ──────────────────────────────────────────────────────────────

export async function getCategories(): Promise<WPCategory[]> {
  return wpFetch<WPCategory[]>(`/categories?per_page=100`, {
    next: { revalidate: 3600, tags: ["categories"] },
  });
}

export async function getCategoryBySlug(
  slug: string
): Promise<WPCategory | null> {
  try {
    const cats = await wpFetch<WPCategory[]>(
      `/categories?slug=${encodeURIComponent(slug)}`,
      { next: { revalidate: 3600 } }
    );
    return cats[0] ?? null;
  } catch {
    return null;
  }
}

export async function getCategoryChildren(parentSlug: string): Promise<WPCategory[]> {
  try {
    const parent = await getCategoryBySlug(parentSlug);
    if (!parent) return [];
    return wpFetch<WPCategory[]>(`/categories?parent=${parent.id}&per_page=100`, {
      next: { revalidate: 3600, tags: ["categories"] },
    });
  } catch {
    return [];
  }
}

// Árbol de categorías: raíz + todas sus descendientes (recursivo).
// Sirve para listar entradas de una categoría padre aunque el post sólo tenga
// marcada una subcategoría (WP REST trata `categories=a,b,c` como OR).
export interface CategorySubtree {
  root: WPCategory;
  /** IDs de la raíz + todas las descendientes */
  ids: number[];
  /** Hijas directas, cada una con los IDs de su propio subárbol */
  children: { category: WPCategory; ids: number[]; count: number }[];
}

export async function getCategorySubtree(
  slug: string
): Promise<CategorySubtree | null> {
  let all: WPCategory[];
  try {
    all = await getCategories();
  } catch (err) {
    console.warn("[getCategorySubtree] Failed to fetch categories:", err);
    return null;
  }

  const root = all.find((c) => c.slug === slug);
  if (!root) return null;

  const childrenOf = (id: number) => all.filter((c) => c.parent === id);

  // IDs del subárbol de `id` (incluido `id`), con guarda anti-ciclos
  const subtreeIds = (id: number): number[] => {
    const acc: number[] = [];
    const queue = [id];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (acc.includes(current)) continue;
      acc.push(current);
      queue.push(...childrenOf(current).map((c) => c.id));
    }
    return acc;
  };

  const countOf = (ids: number[]) =>
    ids.reduce((sum, id) => sum + (all.find((c) => c.id === id)?.count ?? 0), 0);

  const children = childrenOf(root.id)
    .map((category) => {
      const ids = subtreeIds(category.id);
      return { category, ids, count: countOf(ids) };
    })
    .sort((a, b) => a.category.name.localeCompare(b.category.name, "es"));

  return { root, ids: subtreeIds(root.id), children };
}

/** IDs de la categoría "blog" + todas sus subcategorías */
export async function getBlogCategoryIds(): Promise<number[]> {
  const subtree = await getCategorySubtree(CATEGORY_SLUGS.BLOG);
  return subtree?.ids ?? [];
}

// ─── Salas (Custom Post Type) ────────────────────────────────────────────────

type ACFImage = SalaACF["logo_entero"];

const isMediaId = (image: ACFImage): image is number =>
  typeof image === "number" && image > 0;

const salaImageIds = (sala: WPSala): number[] =>
  [sala.acf?.logo_entero, sala.acf?.icono_de_la_sala].filter(isMediaId);

/** Reemplaza los IDs de logo/ícono por su objeto; si no hay media, deja el ID. */
function withSalaImages(sala: WPSala, media: Map<number, WPMedia>): WPSala {
  if (salaImageIds(sala).length === 0) return sala;

  const resolve = (image: ACFImage): ACFImage => {
    const found = isMediaId(image) ? media.get(image) : undefined;
    if (!found) return image;
    return {
      url: found.source_url,
      alt: found.alt_text,
      width: found.media_details?.width,
      height: found.media_details?.height,
    };
  };

  return {
    ...sala,
    acf: {
      ...sala.acf,
      logo_entero: resolve(sala.acf.logo_entero),
      icono_de_la_sala: resolve(sala.acf.icono_de_la_sala),
    },
  };
}

export async function getSalas({
  page = 1,
  perPage = 12,
}: {
  page?: number;
  perPage?: number;
} = {}): Promise<PaginatedResponse<WPSala>> {
  const params = new URLSearchParams({
    _embed: "1",
    page: String(page),
    per_page: String(perPage),
    status: "publish",
  });

  // Intentamos primero con el slug singular "sala", luego con "salas"
  const slugsToTry = ["sala", "salas"];
  let res: Response | null = null;

  for (const slug of slugsToTry) {
    const attempt = await wpRead(`${WP_URL}/wp-json/wp/v2/${slug}?${params}`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600, tags: ["salas"] },
    });
    if (attempt.ok) {
      res = attempt;
      break;
    }
  }

  if (!res || !res.ok) {
    if (!res || res.status === 404) return { items: [], total: 0, totalPages: 0, page, perPage };
    throw new Error(`WP API error: ${res.status}`);
  }

  const rawItems = (await res.json()) as WPSala[];
  const total = Number(res.headers.get("X-WP-Total") ?? 0);
  const totalPages = Number(res.headers.get("X-WP-TotalPages") ?? 1);

  // Resolvemos los IDs de imágenes ACF de todas las salas con un solo pedido.
  const media = await getMediaByIds(rawItems.flatMap(salaImageIds));
  const items = rawItems.map((sala) => withSalaImages(sala, media));

  return { items, total, totalPages, page, perPage };
}

export async function getSalaBySlug(slug: string): Promise<WPSala | null> {
  for (const cptSlug of ["sala", "salas"]) {
    try {
      const res = await wpRead(
        `${WP_URL}/wp-json/wp/v2/${cptSlug}?slug=${encodeURIComponent(slug)}&_embed=1&status=publish`,
        { next: { revalidate: 3600, tags: [`sala-${slug}`] } }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as WPSala[];
      if (data.length === 0) continue;

      const sala = data[0];
      return withSalaImages(sala, await getMediaByIds(salaImageIds(sala)));
    } catch {
      continue;
    }
  }
  return null;
}

export async function getSalaSlugs(): Promise<string[]> {
  for (const cptSlug of ["sala", "salas"]) {
    try {
      const res = await wpRead(
        `${WP_URL}/wp-json/wp/v2/${cptSlug}?per_page=100&status=publish&_fields=slug`,
        { next: { revalidate: 3600 } }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as { slug: string }[];
      if (data.length > 0) return data.map((s) => s.slug);
    } catch {
      continue;
    }
  }
  return [];
}

// ─── Coaches (Custom Post Type) ──────────────────────────────────────────────

export async function getCoaches(): Promise<WPCoach[]> {
  try {
    const res = await wpRead(
      `${WP_URL}/wp-json/wp/v2/coach?per_page=50&status=publish&_embed=1`,
      { next: { revalidate: 3600, tags: ["coaches"] } }
    );
    if (!res.ok) return [];
    return res.json() as Promise<WPCoach[]>;
  } catch {
    return [];
  }
}

export async function getCoachBySlug(slug: string): Promise<WPCoach | null> {
  try {
    const res = await wpRead(
      `${WP_URL}/wp-json/wp/v2/coach?slug=${encodeURIComponent(slug)}&_embed=1&status=publish`,
      { next: { revalidate: 3600, tags: [`coach-${slug}`] } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as WPCoach[];
    return data[0] ?? null;
  } catch {
    return null;
  }
}

export async function getCoachSlugs(): Promise<string[]> {
  try {
    const res = await wpRead(
      `${WP_URL}/wp-json/wp/v2/coach?per_page=100&status=publish&_fields=slug`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { slug: string }[];
    return data.map((c) => c.slug);
  } catch {
    return [];
  }
}

// ─── Media ───────────────────────────────────────────────────────────────────

/** Resuelve varios IDs de media con un solo pedido (antes era uno por ID). */
export async function getMediaByIds(
  ids: number[]
): Promise<Map<number, WPMedia>> {
  // Ordenados y sin repetir: la misma lista usa siempre la misma entrada de caché
  const unique = [...new Set(ids)].sort((a, b) => a - b);
  if (unique.length === 0) return new Map();

  try {
    const media = await wpFetch<WPMedia[]>(
      `/media?include=${unique.join(",")}&per_page=100&_fields=id,source_url,alt_text,media_details`,
      { next: { revalidate: 86400 } }
    );
    return new Map(media.map((item) => [item.id, item]));
  } catch (err) {
    console.warn(`[getMediaByIds] Failed to resolve media IDs ${unique}:`, err);
    return new Map();
  }
}

// ─── Autenticación con WordPress JWT ────────────────────────────────────────
// Requiere plugin: JWT Authentication for WP REST API

export async function wpLogin(
  username: string,
  password: string
): Promise<WPJWTResponse | null> {
  try {
    const res = await fetch(`${WP_URL}/wp-json/jwt-auth/v1/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });

    if (!res.ok) return null;
    return res.json() as Promise<WPJWTResponse>;
  } catch {
    return null;
  }
}

export async function validateWPToken(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${WP_URL}/wp-json/jwt-auth/v1/token/validate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function getWPCurrentUser(token: string): Promise<WPUser | null> {
  try {
    const res = await fetch(`${WP_URL}/wp-json/wp/v2/users/me?context=edit`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json() as Promise<WPUser>;
  } catch {
    return null;
  }
}

// Registro de usuarios vía endpoint custom (snippet PHP atrpoker/v1/register).
// Devuelve { ok: true, data } en éxito o { ok: false, error } con mensaje
// localizado en español para mostrar en el formulario.
export async function wpRegister(
  payload: WPRegisterPayload
): Promise<
  | { ok: true; data: WPRegisterResponse }
  | { ok: false; error: { code: string; message: string; status: number } }
> {
  try {
    const res = await fetch(`${WP_URL}/wp-json/atrpoker/v1/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const json = (await res.json()) as WPRegisterResponse | WPRegisterError;

    if (!res.ok) {
      const err = json as WPRegisterError;
      return {
        ok: false,
        error: {
          code: err.code ?? "unknown_error",
          message: err.message ?? "No se pudo completar el registro.",
          status: err.data?.status ?? res.status,
        },
      };
    }

    return { ok: true, data: json as WPRegisterResponse };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "network_error",
        message:
          err instanceof Error
            ? err.message
            : "Error de red al contactar el servidor.",
        status: 0,
      },
    };
  }
}

// ─── Utilidades de imagen ────────────────────────────────────────────────────

export function getFeaturedImageUrl(
  post: WPPost | WPSala,
  size: string = "large"
): string | null {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media) return null;
  return media.media_details?.sizes?.[size]?.source_url ?? media.source_url;
}

// Entidades HTML más comunes en el contenido de WordPress
const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  middot: "·",
  bull: "•",
  deg: "°",
  euro: "€",
  copy: "©",
  reg: "®",
  trade: "™",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]*);/gi, (match, code: string) => {
    if (code.startsWith("#")) {
      const codePoint = code[1]?.toLowerCase() === "x"
        ? parseInt(code.slice(2), 16)
        : parseInt(code.slice(1), 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff) return match;
      return String.fromCodePoint(codePoint);
    }
    return HTML_ENTITIES[code.toLowerCase()] ?? match;
  });
}

// Etiquetas de bloque: al sacarlas dejan un espacio para no pegar palabras
// ("<p>uno</p><p>dos</p>" → "uno dos", no "unodos")
const BLOCK_TAGS =
  /<\/?(?:p|div|br|hr|h[1-6]|li|ul|ol|table|tr|td|th|thead|tbody|blockquote|section|article|aside|header|footer|figure|figcaption|pre)\b[^>]*>/gi;

/** HTML de WordPress → texto plano legible (para alt, meta descriptions, excerpts…) */
export function stripHtml(html: string): string {
  const text = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(BLOCK_TAGS, " ")
    .replace(/<[^>]+>/g, "");

  return decodeEntities(text).replace(/\s+/g, " ").trim();
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("es-UY", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ─── Progreso del curso (WP user meta) ──────────────────────────────────────
// Requiere endpoint custom en WordPress:
//   GET/POST /wp-json/atrpoker/v1/progreso
// Ver: /wordpress-snippets/register-progreso-endpoint.php

const PROGRESO_ENDPOINT = `${WP_URL}/wp-json/atrpoker/v1/progreso`;

export async function getProgreso(token: string): Promise<Progreso> {
  try {
    const res = await fetch(PROGRESO_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return {};
    const data = await res.json();
    return (data as Progreso) ?? {};
  } catch {
    return {};
  }
}

export async function saveProgreso(
  token: string,
  slug: string,
  completed: boolean
): Promise<boolean> {
  try {
    const res = await fetch(PROGRESO_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ slug, completed }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}
