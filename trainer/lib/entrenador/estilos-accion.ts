// Colores y etiquetas de cada acción, compartidos por botones, feedback y grilla.
import type { Accion } from "../rangos/tipos";

export const COLOR_ACCION: Record<Accion, string> = {
  fold: "#3d4c55",
  limp: "#1d7fc4",
  call: "#148a45",
  raise: "#cf1720",
  "3bet": "#cf1720",
  "4bet": "#b01119",
  squeeze: "#cf1720",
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
