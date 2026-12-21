// Notación de manos de poker: expande expresiones como "77+", "ATs+",
// "KTs-K7s", "AQo+" o "AJ" a la lista de manos canónicas.

import type { Mano } from "./tipos";

/** Rangos de mayor a menor. */
export const RANGOS = ["A", "K", "Q", "J", "T", "9", "8", "7", "6", "5", "4", "3", "2"] as const;
type Rango = (typeof RANGOS)[number];

const valor = (r: Rango): number => RANGOS.length - RANGOS.indexOf(r); // A=13 … 2=1

const esRango = (c: string): c is Rango => (RANGOS as readonly string[]).includes(c);

/** Las 169 manos en el orden de la grilla 13x13 (fila = primera carta). */
export const TODAS_LAS_MANOS: Mano[] = RANGOS.flatMap((fila, i) =>
  RANGOS.map((col, j) => {
    if (i === j) return `${fila}${col}`;
    return i < j ? `${fila}${col}s` : `${col}${fila}o`;
  }),
);

const SET_MANOS = new Set(TODAS_LAS_MANOS);

export const esManoValida = (m: string): boolean => SET_MANOS.has(m);

/** Cantidad de combinaciones reales de una mano (pareja 6, suited 4, offsuit 12). */
export const combos = (m: Mano): number => (m.length === 2 ? 6 : m.endsWith("s") ? 4 : 12);

export const TOTAL_COMBOS = 1326;

type Base = { alta: Rango; baja: Rango; tipo: "par" | "s" | "o" | "ambos" };

const normalizar = (texto: string): string =>
  texto.trim().replace(/10/g, "T").replace(/\s+/g, "").toUpperCase().replace(/S$/, "s").replace(/O$/, "o");

/** "AKs" → {alta:A, baja:K, tipo:s}. Devuelve null si no es una mano base válida. */
const parsearBase = (texto: string): Base | null => {
  const t = texto.replace(/S$/, "s").replace(/O$/, "o");
  const m = /^([AKQJT2-9])([AKQJT2-9])([so]?)$/.exec(t);
  if (!m) return null;
  const [, a, b, sufijo] = m;
  if (!esRango(a) || !esRango(b)) return null;
  if (a === b) return sufijo ? null : { alta: a, baja: b, tipo: "par" };
  const [alta, baja] = valor(a) > valor(b) ? [a, b] : [b, a];
  return { alta, baja, tipo: sufijo === "s" ? "s" : sufijo === "o" ? "o" : "ambos" };
};

const manosDe = (alta: Rango, baja: Rango, tipo: Base["tipo"]): Mano[] => {
  if (tipo === "par") return [`${alta}${alta}`];
  if (tipo === "ambos") return [`${alta}${baja}s`, `${alta}${baja}o`];
  return [`${alta}${baja}${tipo}`];
};

const rangoPorValor = (v: number): Rango => RANGOS[RANGOS.length - v];

/**
 * Expande una expresión de rango a manos canónicas.
 * Lanza Error con un mensaje en castellano si la expresión no es válida.
 */
export const expandirExpresion = (expresion: string): Mano[] => {
  const t = normalizar(expresion);
  if (!t) throw new Error("expresión vacía");

  // Rango con guion: "QQ-88", "KTs-K7s", "A5s-A2s"
  if (t.includes("-")) {
    const [izq, der, ...resto] = t.split("-");
    if (resto.length) throw new Error(`"${expresion}" tiene más de un guion`);
    const a = parsearBase(izq);
    const b = parsearBase(der);
    if (!a || !b) throw new Error(`"${expresion}" no es un rango válido`);
    if (a.tipo !== b.tipo) throw new Error(`"${expresion}": los dos extremos deben ser del mismo tipo`);
    if (a.tipo === "par") {
      const [hi, lo] = [Math.max(valor(a.alta), valor(b.alta)), Math.min(valor(a.alta), valor(b.alta))];
      const out: Mano[] = [];
      for (let v = hi; v >= lo; v--) out.push(...manosDe(rangoPorValor(v), rangoPorValor(v), "par"));
      return out;
    }
    if (a.alta !== b.alta) {
      throw new Error(`"${expresion}": en un rango con guion la primera carta debe ser la misma (ej. KTs-K7s)`);
    }
    const [hi, lo] = [Math.max(valor(a.baja), valor(b.baja)), Math.min(valor(a.baja), valor(b.baja))];
    const out: Mano[] = [];
    for (let v = hi; v >= lo; v--) out.push(...manosDe(a.alta, rangoPorValor(v), a.tipo));
    return out;
  }

  // Rango con "+": "77+", "ATs+", "AQo+", "KT+"
  if (t.endsWith("+")) {
    const base = parsearBase(t.slice(0, -1));
    if (!base) throw new Error(`"${expresion}" no es un rango válido`);
    const out: Mano[] = [];
    if (base.tipo === "par") {
      for (let v = valor(base.alta); v <= 13; v++) out.push(...manosDe(rangoPorValor(v), rangoPorValor(v), "par"));
      return out;
    }
    for (let v = valor(base.baja); v < valor(base.alta); v++) {
      out.push(...manosDe(base.alta, rangoPorValor(v), base.tipo));
    }
    return out;
  }

  const base = parsearBase(t);
  if (!base) throw new Error(`"${expresion}" no es una mano válida`);
  return manosDe(base.alta, base.baja, base.tipo);
};
