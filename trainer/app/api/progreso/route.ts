import { NextResponse } from "next/server";
import { leerWpToken } from "@trainer/lib/wp-token";
import { wpGuardarProgresoTrainer, wpLeerProgresoTrainer } from "@trainer/lib/wordpress";
import { sanitizarProgreso } from "@trainer/lib/entrenador/progreso";

export const runtime = "nodejs";

const LIMITE_BYTES = 256 * 1024;

// GET /api/progreso → { progreso: Progreso | null, disponible: boolean }
// disponible=false cuando el snippet de WordPress todavía no está instalado.
export async function GET() {
  const token = await leerWpToken();
  if (!token) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const crudo = await wpLeerProgresoTrainer(token);
  if (crudo === null) return NextResponse.json({ progreso: null, disponible: false });
  const progreso = sanitizarProgreso((crudo as { progreso?: unknown })?.progreso);
  return NextResponse.json({ progreso, disponible: true });
}

// PUT /api/progreso  body: { progreso }
export async function PUT(request: Request) {
  const token = await leerWpToken();
  if (!token) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const texto = await request.text();
  if (texto.length > LIMITE_BYTES) return NextResponse.json({ error: "Progreso demasiado grande" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(texto);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const progreso = sanitizarProgreso((body as { progreso?: unknown })?.progreso);
  if (!progreso) return NextResponse.json({ error: "Progreso inválido" }, { status: 400 });
  const ok = await wpGuardarProgresoTrainer(token, progreso);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "No se pudo guardar" }, { status: 502 });
}
