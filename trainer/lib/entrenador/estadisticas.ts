// Cálculos de estadísticas y repaso de errores a partir del historial local.
// Funciones puras: no leen ni escriben localStorage.

import type { Posicion, TipoSpot } from "../rangos/tipos";
import type { RegistroMano } from "./progreso";

export type Conteo = { manos: number; aciertos: number };

export const precision = (c: Conteo): number | null => (c.manos ? Math.round((100 * c.aciertos) / c.manos) : null);

const sumar = (mapa: Map<string, Conteo>, clave: string, acierto: boolean) => {
  const c = mapa.get(clave) ?? { manos: 0, aciertos: 0 };
  c.manos += 1;
  if (acierto) c.aciertos += 1;
  mapa.set(clave, c);
};

export type Resumen = {
  total: Conteo;
  porTipo: Map<TipoSpot, Conteo>;
  porPosicion: Map<Posicion, Conteo>;
  /** Clave: `${nivel}|${spotId}` */
  porSpot: Map<string, Conteo>;
  mejorRacha: number;
};

/** Agrupa el historial (opcionalmente de un solo nivel). */
export const resumir = (historial: RegistroMano[], nivel?: string): Resumen => {
  const total: Conteo = { manos: 0, aciertos: 0 };
  const porTipo = new Map<TipoSpot, Conteo>();
  const porPosicion = new Map<Posicion, Conteo>();
  const porSpot = new Map<string, Conteo>();
  let racha = 0;
  let mejorRacha = 0;
  for (const r of historial) {
    if (nivel && r.nivel !== nivel) continue;
    const ok = r.resultado !== "error";
    total.manos += 1;
    if (ok) total.aciertos += 1;
    sumar(porTipo as Map<string, Conteo>, r.tipo, ok);
    sumar(porPosicion as Map<string, Conteo>, r.heroe, ok);
    sumar(porSpot, `${r.nivel}|${r.spotId}`, ok);
    racha = ok ? racha + 1 : 0;
    mejorRacha = Math.max(mejorRacha, racha);
  }
  return { total, porTipo, porPosicion, porSpot, mejorRacha };
};

/** Spots con peor precisión (mínimo `minManos` jugadas), del peor al mejor. */
export const spotsMasDificiles = (resumen: Resumen, minManos = 5, max = 5) =>
  [...resumen.porSpot.entries()]
    .filter(([, c]) => c.manos >= minManos)
    .map(([clave, c]) => {
      const [nivel, spotId] = clave.split("|");
      return { nivel, spotId, ...c, precision: precision(c) ?? 0 };
    })
    .sort((a, b) => a.precision - b.precision || b.manos - a.manos)
    .slice(0, max);

export type Pendiente = Pick<RegistroMano, "nivel" | "spotId" | "mano" | "accion" | "ts">;

/**
 * Manos para repasar: combinaciones (nivel, spot, mano) cuya ÚLTIMA respuesta
 * fue un error. Al acertarla en el repaso, sale de la lista sola.
 * Ordenadas de la más reciente a la más vieja.
 */
export const pendientesDeRepaso = (historial: RegistroMano[], nivel?: string): Pendiente[] => {
  const ultima = new Map<string, RegistroMano>();
  for (const r of historial) {
    if (nivel && r.nivel !== nivel) continue;
    ultima.set(`${r.nivel}|${r.spotId}|${r.mano}`, r);
  }
  return [...ultima.values()]
    .filter((r) => r.resultado === "error")
    .sort((a, b) => b.ts - a.ts)
    .map(({ nivel, spotId, mano, accion, ts }) => ({ nivel, spotId, mano, accion, ts }));
};

/** Mensaje para hitos de racha (5, 10, 20, 30…). */
export const hitoDeRacha = (racha: number): string | null => {
  if (racha === 5) return "¡Racha de 5! Vas bien.";
  if (racha === 10) return "¡10 seguidas! Estás en zona.";
  if (racha >= 20 && racha % 10 === 0) return `¡${racha} seguidas! Nivel coach.`;
  return null;
};
