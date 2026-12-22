// Tipos del modelo de rangos del trainer.
// Los rangos se escriben en archivos de texto (carpeta /rangos) y se
// convierten a estas estructuras con `parsearArchivoRangos`.

export const POSICIONES = ["UTG", "MP", "CO", "BTN", "SB", "BB"] as const;
export type Posicion = (typeof POSICIONES)[number];

export const TIPOS_SPOT = ["RFI", "VS_OPEN", "VS_3BET", "SQUEEZE"] as const;
export type TipoSpot = (typeof TIPOS_SPOT)[number];

export const ACCIONES = ["fold", "limp", "call", "raise", "3bet", "4bet", "squeeze"] as const;
export type Accion = (typeof ACCIONES)[number];

/** Clave canónica de una de las 169 manos: "AA", "AKs", "AKo". */
export type Mano = string;

/**
 * Frecuencia (0-100) de cada acción distinta de fold para una mano.
 * El fold es implícito: 100 - suma de las demás.
 */
export type EstrategiaMano = Partial<Record<Exclude<Accion, "fold">, number>>;

export type Spot = {
  /** Identificador estable, ej. "rfi-co", "vsopen-btn-vs-co". */
  id: string;
  tipo: TipoSpot;
  heroe: Posicion;
  /** Quien abrió (VS_OPEN, SQUEEZE) o quien 3-beteó (VS_3BET). */
  villano?: Posicion;
  /** Solo SQUEEZE: quien pagó la apertura. */
  caller?: Posicion;
  /** Acciones (además de fold) que el jugador puede elegir en este spot. */
  acciones: Exclude<Accion, "fold">[];
  /** Manos que no son fold puro. Toda mano ausente es fold 100%. */
  estrategia: Record<Mano, EstrategiaMano>;
  /** Línea del archivo donde empieza el spot (para mensajes de error). */
  linea: number;
};

export type EstadoRangos = "provisorio" | "a confirmar" | "validado";

export type ArchivoRangos = {
  /** Slug del nivel, tomado del nombre del archivo (ej. "microlimites"). */
  nivel: string;
  titulo: string;
  estado: EstadoRangos;
  fuente: string;
  formato: string;
  spots: Spot[];
};

export type Problema = {
  linea: number;
  mensaje: string;
};

export type ResultadoParseo = {
  archivo: ArchivoRangos | null;
  errores: Problema[];
  avisos: Problema[];
};
