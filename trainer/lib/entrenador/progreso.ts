// Progreso del jugador guardado en el navegador (localStorage).
// En el paso 4 se sincroniza con la cuenta ATR; el formato está versionado
// para poder migrarlo.

import type { Accion, Mano, Posicion, TipoSpot } from "../rangos/tipos";
import type { Resultado } from "./repartir";

export type RegistroMano = {
  nivel: string;
  spotId: string;
  tipo: TipoSpot;
  heroe: Posicion;
  mano: Mano;
  accion: Accion;
  resultado: Resultado;
  /** Timestamp en ms. */
  ts: number;
};

export type Progreso = {
  version: 1;
  manosTotales: number;
  aciertosTotales: number;
  rachaActual: number;
  mejorRacha: number;
  /** Últimas manos jugadas (máximo HISTORIAL_MAX), la más reciente al final. */
  historial: RegistroMano[];
  /**
   * Id de la cuenta ATR con la que se sincronizó este progreso. Si en el
   * dispositivo inicia sesión otra cuenta, no se mezclan los datos.
   */
  cuentaId?: string;
};

export const HISTORIAL_MAX = 500;
const CLAVE = "atr-trainer:progreso:v1";

export const progresoVacio = (): Progreso => ({
  version: 1,
  manosTotales: 0,
  aciertosTotales: 0,
  rachaActual: 0,
  mejorRacha: 0,
  historial: [],
});

export const leerProgreso = (): Progreso => {
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (!crudo) return progresoVacio();
    const p = JSON.parse(crudo) as Progreso;
    return p?.version === 1 && Array.isArray(p.historial) ? p : progresoVacio();
  } catch {
    return progresoVacio();
  }
};

export const guardarProgreso = (p: Progreso): void => {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    // Modo privado o almacenamiento lleno: el trainer sigue funcionando sin guardar.
  }
};

export const registrarMano = (p: Progreso, r: RegistroMano): Progreso => {
  const acierto = r.resultado !== "error";
  const rachaActual = acierto ? p.rachaActual + 1 : 0;
  return {
    ...p,
    manosTotales: p.manosTotales + 1,
    aciertosTotales: p.aciertosTotales + (acierto ? 1 : 0),
    rachaActual,
    mejorRacha: Math.max(p.mejorRacha, rachaActual),
    historial: [...p.historial, r].slice(-HISTORIAL_MAX),
  };
};

export const borrarProgreso = (): Progreso => {
  const vacio = progresoVacio();
  guardarProgreso(vacio);
  return vacio;
};

// ─── Sincronización con la cuenta ATR ───────────────────────────────────────

/** Manos que se pueden jugar sin cuenta antes de pedir el registro. */
export const MANOS_SIN_CUENTA = 20;

/** Identidad de una mano del historial (no hay dos manos en el mismo ms con el mismo spot y mano). */
const claveRegistro = (r: RegistroMano) => `${r.ts}|${r.nivel}|${r.spotId}|${r.mano}`;

const rachaFinal = (historial: RegistroMano[]): number => {
  let n = 0;
  for (let i = historial.length - 1; i >= 0 && historial[i].resultado !== "error"; i--) n++;
  return n;
};

/**
 * Une el progreso del dispositivo con el de la cuenta. Las manos locales que
 * el servidor no tiene se suman a sus contadores; el historial se une sin
 * duplicados.
 */
export const fusionarProgreso = (local: Progreso, servidor: Progreso): Progreso => {
  const enServidor = new Set(servidor.historial.map(claveRegistro));
  const nuevas = local.historial.filter((r) => !enServidor.has(claveRegistro(r)));
  const historial = [...servidor.historial, ...nuevas].sort((a, b) => a.ts - b.ts).slice(-HISTORIAL_MAX);
  return {
    version: 1,
    manosTotales: servidor.manosTotales + nuevas.length,
    aciertosTotales: servidor.aciertosTotales + nuevas.filter((r) => r.resultado !== "error").length,
    rachaActual: rachaFinal(historial),
    mejorRacha: Math.max(local.mejorRacha, servidor.mejorRacha, rachaFinal(historial)),
    historial,
  };
};

const esNumero = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0;
const esTexto = (x: unknown, max = 40): x is string => typeof x === "string" && x.length > 0 && x.length <= max;

/**
 * Valida y limpia un progreso que viene de afuera (servidor o cliente).
 * Devuelve null si la forma no es válida.
 */
export const sanitizarProgreso = (x: unknown): Progreso | null => {
  if (!x || typeof x !== "object") return null;
  const p = x as Record<string, unknown>;
  if (p.version !== 1 || !Array.isArray(p.historial)) return null;
  if (![p.manosTotales, p.aciertosTotales, p.rachaActual, p.mejorRacha].every(esNumero)) return null;
  const historial: RegistroMano[] = [];
  for (const h of p.historial.slice(-HISTORIAL_MAX)) {
    if (!h || typeof h !== "object") continue;
    const r = h as Record<string, unknown>;
    if (
      esTexto(r.nivel) &&
      esTexto(r.spotId, 60) &&
      esTexto(r.tipo, 10) &&
      esTexto(r.heroe, 4) &&
      esTexto(r.mano, 3) &&
      esTexto(r.accion, 10) &&
      (r.resultado === "correcto" || r.resultado === "mixto" || r.resultado === "error") &&
      esNumero(r.ts)
    ) {
      historial.push({
        nivel: r.nivel,
        spotId: r.spotId,
        tipo: r.tipo as RegistroMano["tipo"],
        heroe: r.heroe as RegistroMano["heroe"],
        mano: r.mano,
        accion: r.accion as RegistroMano["accion"],
        resultado: r.resultado,
        ts: r.ts,
      });
    }
  }
  const out: Progreso = {
    version: 1,
    manosTotales: Math.floor(p.manosTotales as number),
    aciertosTotales: Math.floor(p.aciertosTotales as number),
    rachaActual: Math.floor(p.rachaActual as number),
    mejorRacha: Math.floor(p.mejorRacha as number),
    historial,
  };
  if (typeof p.cuentaId === "string" && p.cuentaId.length <= 20) out.cuentaId = p.cuentaId;
  return out;
};
