// Lógica pura del trainer: elegir spot y mano, armar cartas concretas y
// evaluar la respuesta del jugador. Sin dependencias de React ni del DOM.

import { combos, RANGOS, TODAS_LAS_MANOS } from "../rangos/manos";
import type { Accion, EstrategiaMano, Mano, Spot, TipoSpot } from "../rangos/tipos";

export type Palo = "s" | "h" | "d" | "c";
export type Carta = { rango: string; palo: Palo };

/** Frecuencias (0-100) de TODAS las acciones del spot para una mano, incluido fold. */
export type Frecuencias = Partial<Record<Accion, number>>;

export type Resultado = "correcto" | "mixto" | "error";

export type Evaluacion = {
  resultado: Resultado;
  frecuencias: Frecuencias;
  /** Acción(es) con mayor frecuencia. */
  mejores: Accion[];
};

type Azar = () => number;

const elegir = <T,>(lista: readonly T[], azar: Azar): T => lista[Math.floor(azar() * lista.length)];

export const filtrarSpots = (spots: Spot[], tipos: TipoSpot[]): Spot[] =>
  tipos.length === 0 ? spots : spots.filter((s) => tipos.includes(s.tipo));

export const elegirSpot = (spots: Spot[], azar: Azar = Math.random): Spot => elegir(spots, azar);

const posEnGrilla = (m: Mano): [number, number] => {
  const a = RANGOS.indexOf(m[0] as (typeof RANGOS)[number]);
  const b = RANGOS.indexOf(m[1] as (typeof RANGOS)[number]);
  if (m.length === 2) return [a, a];
  return m.endsWith("s") ? [a, b] : [b, a];
};

/**
 * Manos "interesantes" de un spot: las que se juegan y sus vecinas en la
 * grilla 13x13 (la frontera del rango, donde están las decisiones difíciles).
 */
export const manosInteresantes = (spot: Spot): Mano[] => {
  const jugadas = new Set(Object.keys(spot.estrategia));
  const celdas = new Set([...jugadas].map((m) => posEnGrilla(m).join(",")));
  return TODAS_LAS_MANOS.filter((m) => {
    if (jugadas.has(m)) return true;
    const [f, c] = posEnGrilla(m);
    for (const [df, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      if (celdas.has(`${f + df},${c + dc}`)) return true;
    }
    return false;
  });
};

/** Elige una mano al azar ponderando por combinaciones reales. */
const manoPorCombos = (manos: Mano[], azar: Azar): Mano => {
  const total = manos.reduce((s, m) => s + combos(m), 0);
  let x = azar() * total;
  for (const m of manos) {
    x -= combos(m);
    if (x < 0) return m;
  }
  return manos[manos.length - 1];
};

/**
 * Manos con las que se puede llegar a un spot. Frente a un 3-bet, solo las que
 * el héroe abre desde su posición: nadie "abrió 72o desde UTG".
 */
export const manosPosibles = (spot: Spot, spots: Spot[]): Mano[] => {
  if (spot.tipo !== "VS_3BET") return TODAS_LAS_MANOS;
  const rfi = spots.find((s) => s.tipo === "RFI" && s.heroe === spot.heroe);
  const abre = rfi ? Object.keys(rfi.estrategia) : [];
  return abre.length > 0 ? abre : TODAS_LAS_MANOS;
};

/**
 * 70% de las veces la mano sale de la frontera del rango (decisiones que
 * enseñan); 30% de cualquier mano, como en una sesión real.
 */
export const elegirMano = (spot: Spot, spots: Spot[], azar: Azar = Math.random): Mano => {
  const posibles = manosPosibles(spot, spots);
  const interesantes = manosInteresantes(spot).filter((m) => posibles.includes(m));
  const pool = azar() < 0.7 && interesantes.length > 0 ? interesantes : posibles;
  return manoPorCombos(pool, azar);
};

const PALOS: Palo[] = ["s", "h", "d", "c"];

/** Convierte "AKs" en dos cartas concretas con palos coherentes. */
export const cartasDe = (mano: Mano, azar: Azar = Math.random): [Carta, Carta] => {
  const p1 = elegir(PALOS, azar);
  if (mano.endsWith("s")) return [{ rango: mano[0], palo: p1 }, { rango: mano[1], palo: p1 }];
  const otros = PALOS.filter((p) => p !== p1);
  return [{ rango: mano[0], palo: p1 }, { rango: mano[1], palo: elegir(otros, azar) }];
};

export const frecuenciasDe = (spot: Spot, mano: Mano): Frecuencias => {
  const est: EstrategiaMano = spot.estrategia[mano] ?? {};
  const f: Frecuencias = {};
  let suma = 0;
  for (const a of spot.acciones) {
    const v = est[a] ?? 0;
    if (v > 0) f[a] = v;
    suma += v;
  }
  const fold = Math.round((100 - suma) * 100) / 100;
  if (fold > 0) f.fold = fold;
  return f;
};

/**
 * Reglas:
 * - correcto: la acción elegida es la más frecuente, o se juega ≥ 50%.
 * - mixto: la acción elegida forma parte de la estrategia (frecuencia > 0)
 *   pero no es la principal. Cuenta como acierto.
 * - error: la acción elegida no se juega nunca con esa mano.
 */
export const evaluar = (spot: Spot, mano: Mano, elegida: Accion): Evaluacion => {
  const frecuencias = frecuenciasDe(spot, mano);
  const max = Math.max(...Object.values(frecuencias).map((v) => v ?? 0));
  const mejores = (Object.keys(frecuencias) as Accion[]).filter((a) => frecuencias[a] === max);
  const f = frecuencias[elegida] ?? 0;
  const resultado: Resultado = f <= 0 ? "error" : f >= 50 || f === max ? "correcto" : "mixto";
  return { resultado, frecuencias, mejores };
};

export const esAcierto = (r: Resultado): boolean => r !== "error";
