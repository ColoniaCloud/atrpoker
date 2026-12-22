import type { Carta, Palo } from "@trainer/lib/entrenador/repartir";

// Baraja de 4 colores: ayuda a distinguir suited / offsuit de un vistazo.
const PALO: Record<Palo, { simbolo: string; color: string; nombre: string }> = {
  s: { simbolo: "♠", color: "#10151c", nombre: "picas" },
  h: { simbolo: "♥", color: "#d0121b", nombre: "corazones" },
  d: { simbolo: "♦", color: "#1d5fd6", nombre: "diamantes" },
  c: { simbolo: "♣", color: "#12873f", nombre: "tréboles" },
};
const NOMBRE_RANGO: Record<string, string> = { T: "10" };

export function NaipeFrente({ carta }: { carta: Carta }) {
  const p = PALO[carta.palo];
  const rango = NOMBRE_RANGO[carta.rango] ?? carta.rango;
  return (
    <div role="img" aria-label={`${rango} de ${p.nombre}`} className="naipe naipe-frente" style={{ color: p.color }}>
      <span aria-hidden className="naipe-indice">
        <span>{rango}</span>
        <span className="naipe-palo">{p.simbolo}︎</span>
      </span>
      <span aria-hidden className="naipe-centro">{p.simbolo}︎</span>
    </div>
  );
}

export function NaipeDorso() {
  return <div aria-hidden className="naipe naipe-dorso" />;
}
