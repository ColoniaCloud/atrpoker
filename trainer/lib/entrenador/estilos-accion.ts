// Colores y etiquetas de cada acción, compartidos por botones, feedback y grilla.
import type { Accion } from "../rangos/tipos";

export const COLOR_ACCION: Record<Accion, string> = {
  fold: "#334155",
  limp: "#0ea5e9",
  call: "#22c55e",
  raise: "#e11d48",
  "3bet": "#e11d48",
  "4bet": "#be123c",
  squeeze: "#e11d48",
};

export const ETIQUETA_ACCION: Record<Accion, string> = {
  fold: "Fold",
  limp: "Limp",
  call: "Call",
  raise: "Raise",
  "3bet": "3-bet",
  "4bet": "4-bet",
  squeeze: "Squeeze",
};

/** Atajo de teclado (escritorio) para cada acción. */
export const TECLA_ACCION: Record<Accion, string> = {
  fold: "f",
  limp: "l",
  call: "c",
  raise: "r",
  "3bet": "3",
  "4bet": "4",
  squeeze: "s",
};
