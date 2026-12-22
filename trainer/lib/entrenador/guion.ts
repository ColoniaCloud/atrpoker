// Guion visual de una mano: qué hace cada rival antes de que le toque al héroe.
// Lógica pura, sin React. Los tamaños de apuesta son solo ilustrativos: no
// influyen en la corrección, que depende únicamente de los rangos.
import { POSICIONES, type Accion, type Posicion, type Spot } from "../rangos/tipos";

export type Paso = { pos: Posicion; accion: Accion; monto: number };

const CIEGAS: Partial<Record<Posicion, number>> = { SB: 0.5, BB: 1 };
export const STACK_INICIAL = 100;

/** Tamaños de apertura que figuran en las tablas de ATR. */
const APERTURA: Record<Posicion, number> = { UTG: 2.2, MP: 2.2, CO: 2.5, BTN: 2.5, SB: 3, BB: 3 };

const ORDEN_POSTFLOP: Posicion[] = ["SB", "BB", "UTG", "MP", "CO", "BTN"];
const enPosicion = (a: Posicion, b: Posicion) => ORDEN_POSTFLOP.indexOf(a) > ORDEN_POSTFLOP.indexOf(b);
const redondear = (n: number) => Math.round(n * 2) / 2;

const tamano3bet = (quien: Posicion, abrio: Posicion) =>
  redondear(APERTURA[abrio] * (enPosicion(quien, abrio) ? 3 : 4));

/** Total que el héroe tendría puesto en la mesa si elige esta acción. */
export const montoDe = (spot: Spot, accion: Accion): number => {
  const abrio = spot.villano;
  switch (accion) {
    case "fold":
      return CIEGAS[spot.heroe] ?? 0;
    case "limp":
      return 1;
    case "raise":
      return APERTURA[spot.heroe];
    case "call":
      if (!abrio) return 1;
      return spot.tipo === "VS_3BET" ? tamano3bet(abrio, spot.heroe) : APERTURA[abrio];
    case "3bet":
      return abrio ? tamano3bet(spot.heroe, abrio) : 0;
    case "4bet":
      return abrio ? redondear(tamano3bet(abrio, spot.heroe) * 2.2) : 0;
    case "squeeze":
      return abrio ? redondear(tamano3bet(spot.heroe, abrio) + APERTURA[abrio]) : 0;
  }
};

/** Acciones previas al turno del héroe, en orden. */
export const guionDe = (spot: Spot): Paso[] => {
  const iHeroe = POSICIONES.indexOf(spot.heroe);
  const fold = (pos: Posicion): Paso => ({ pos, accion: "fold", monto: CIEGAS[pos] ?? 0 });

  if (spot.tipo === "VS_3BET" && spot.villano) {
    const villano = spot.villano;
    return [
      ...POSICIONES.slice(0, iHeroe).map(fold),
      { pos: spot.heroe, accion: "raise", monto: APERTURA[spot.heroe] },
      ...POSICIONES.slice(iHeroe + 1).map(
        (pos): Paso => (pos === villano ? { pos, accion: "3bet", monto: tamano3bet(villano, spot.heroe) } : fold(pos)),
      ),
    ];
  }
  return POSICIONES.slice(0, iHeroe).map((pos): Paso => {
    if (pos === spot.villano) return { pos, accion: "raise", monto: APERTURA[pos] };
    if (pos === spot.caller && spot.villano) return { pos, accion: "call", monto: APERTURA[spot.villano] };
    return fold(pos);
  });
};

export type EstadoAsiento = { apuesta: number; accion: Accion | null };
export type EstadoMesa = { asientos: Record<Posicion, EstadoAsiento>; bote: number };

export const estadoMesa = (pasos: Paso[]): EstadoMesa => {
  const asientos = Object.fromEntries(
    POSICIONES.map((p) => [p, { apuesta: CIEGAS[p] ?? 0, accion: null }]),
  ) as Record<Posicion, EstadoAsiento>;
  for (const p of pasos) asientos[p.pos] = { apuesta: p.monto, accion: p.accion };
  return { asientos, bote: POSICIONES.reduce((s, p) => s + asientos[p].apuesta, 0) };
};

export const formatearBB = (n: number) => `${(Math.round(n * 10) / 10).toString().replace(".", ",")} BB`;
