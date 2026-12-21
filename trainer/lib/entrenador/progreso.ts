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
