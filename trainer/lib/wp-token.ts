import "server-only";
import { cookies } from "next/headers";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

/** JWT de WordPress del usuario logueado (leído del token cifrado), o null. */
export const leerWpToken = async (): Promise<string | null> => {
  if (!SECRET) return null;
  const store = await cookies();
  const req = { headers: { cookie: store.getAll().map((c) => `${c.name}=${c.value}`).join("; ") } };
  for (const secureCookie of [true, false]) {
    const token = await getToken({ req, secret: SECRET, secureCookie });
    if (typeof token?.wpToken === "string") return token.wpToken;
  }
  return null;
};
