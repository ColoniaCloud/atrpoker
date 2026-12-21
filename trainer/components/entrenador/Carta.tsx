import type { Carta as TCarta, Palo } from "@trainer/lib/entrenador/repartir";

// Baraja de 4 colores: ayuda a distinguir suited / offsuit de un vistazo.
const PALO: Record<Palo, { simbolo: string; color: string; nombre: string }> = {
  s: { simbolo: "♠", color: "#0f172a", nombre: "picas" },
  h: { simbolo: "♥", color: "#dc2626", nombre: "corazones" },
  d: { simbolo: "♦", color: "#2563eb", nombre: "diamantes" },
  c: { simbolo: "♣", color: "#16a34a", nombre: "tréboles" },
};

const NOMBRE_RANGO: Record<string, string> = { T: "10", J: "J", Q: "Q", K: "K", A: "A" };

export function Carta({ carta }: { carta: TCarta }) {
  const p = PALO[carta.palo];
  const rango = NOMBRE_RANGO[carta.rango] ?? carta.rango;
  return (
    <div
      role="img"
      aria-label={`${rango} de ${p.nombre}`}
      className="flex h-24 w-[4.25rem] flex-col items-center justify-center rounded-lg bg-white shadow-lg shadow-black/40"
      style={{ color: p.color }}
    >
      <span className="font-display text-3xl font-black leading-none">{rango}</span>
      <span className="text-3xl leading-none">{p.simbolo}</span>
    </div>
  );
}
