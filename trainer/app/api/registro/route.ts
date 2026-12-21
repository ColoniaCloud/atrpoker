import { NextResponse } from "next/server";
import { wpRegistrar } from "@trainer/lib/wordpress";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const mayorDeEdad = body?.mayorDeEdad === true;

  if (!mayorDeEdad) {
    return NextResponse.json({ error: "Tenés que confirmar que sos mayor de 18 años." }, { status: 400 });
  }
  if (username.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return NextResponse.json(
      { error: "Completá usuario (3+ caracteres), email válido y contraseña (8+ caracteres)." },
      { status: 400 },
    );
  }

  const r = await wpRegistrar({ username, email, password });
  if (!r.ok) return NextResponse.json({ error: r.mensaje }, { status: r.status >= 400 ? r.status : 400 });
  // El cliente inicia sesión con usuario y contraseña después del registro.
  return NextResponse.json({ ok: true }, { status: 201 });
}
