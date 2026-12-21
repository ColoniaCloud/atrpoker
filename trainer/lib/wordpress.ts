// Comunicación con el WordPress de ATR (el mismo que usa atrpoker.com).
// Solo servidor: el JWT de WordPress nunca llega al navegador.
import "server-only";

const WP_URL = (process.env.WORDPRESS_URL ?? "https://atrpoker.com").replace(/\/$/, "");

type JWTResponse = { token: string; user_email: string; user_nicename: string; user_display_name: string };
type WPUser = { id: number; name: string; roles?: string[]; avatar_urls?: Record<string, string> };

const json = { "Content-Type": "application/json" };
const conToken = (token: string) => ({ ...json, Authorization: `Bearer ${token}` });

export const wpLogin = async (username: string, password: string): Promise<JWTResponse | null> => {
  try {
    const res = await fetch(`${WP_URL}/wp-json/jwt-auth/v1/token`, {
      method: "POST",
      headers: json,
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as JWTResponse) : null;
  } catch {
    return null;
  }
};

export const wpUsuarioActual = async (token: string): Promise<WPUser | null> => {
  try {
    const res = await fetch(`${WP_URL}/wp-json/wp/v2/users/me?context=edit`, {
      headers: conToken(token),
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as WPUser) : null;
  } catch {
    return null;
  }
};

export type RegistroPayload = { username: string; email: string; password: string; name?: string };

/** Usa el endpoint de registro que ya existe para atrpoker.com (snippet atrpoker/v1/register). */
export const wpRegistrar = async (
  payload: RegistroPayload,
): Promise<{ ok: true } | { ok: false; mensaje: string; status: number }> => {
  try {
    const res = await fetch(`${WP_URL}/wp-json/atrpoker/v1/register`, {
      method: "POST",
      headers: json,
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (res.ok) return { ok: true };
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    return { ok: false, mensaje: err.message ?? "No se pudo crear la cuenta.", status: res.status };
  } catch {
    return { ok: false, mensaje: "No pudimos conectar con el servidor. Probá de nuevo en un rato.", status: 502 };
  }
};

const ENDPOINT_PROGRESO = `${WP_URL}/wp-json/atrpoker/v1/trainer-progreso`;

/**
 * Progreso del trainer guardado en el usuario de WordPress
 * (snippet trainer/wordpress-snippets/trainer-progreso-endpoint.php).
 * Devuelve null si el endpoint no existe o falla.
 */
export const wpLeerProgresoTrainer = async (token: string): Promise<unknown | null> => {
  try {
    const res = await fetch(ENDPOINT_PROGRESO, { headers: conToken(token), cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

export const wpGuardarProgresoTrainer = async (token: string, progreso: unknown): Promise<boolean> => {
  try {
    const res = await fetch(ENDPOINT_PROGRESO, {
      method: "POST",
      headers: conToken(token),
      body: JSON.stringify({ progreso }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
};
