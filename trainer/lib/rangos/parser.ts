// Parser del formato de texto de rangos (ver rangos/COMO-CARGAR-RANGOS.md).
// No depende de Node ni del navegador: se usa en el build, en el script
// de verificación y en los tests.

import { expandirExpresion, esManoValida } from "./manos";
import {
  POSICIONES,
  type Accion,
  type ArchivoRangos,
  type EstadoRangos,
  type EstrategiaMano,
  type Posicion,
  type Problema,
  type ResultadoParseo,
  type Spot,
  type TipoSpot,
} from "./tipos";

type AccionJugable = Exclude<Accion, "fold">;

/** Acciones permitidas en cada tipo de spot (además de fold). */
export const ACCIONES_POR_TIPO: Record<TipoSpot, AccionJugable[]> = {
  RFI: ["raise", "limp"],
  VS_OPEN: ["3bet", "call"],
  VS_3BET: ["4bet", "call"],
  SQUEEZE: ["squeeze", "call"],
};

/** Nombres que se aceptan al principio de cada línea de acción. */
const ALIAS_ACCION: Record<string, Accion> = {
  fold: "fold",
  foldear: "fold",
  tirar: "fold",
  limp: "limp",
  limpear: "limp",
  call: "call",
  pagar: "call",
  llamar: "call",
  raise: "raise",
  subir: "raise",
  abrir: "raise",
  open: "raise",
  "3bet": "3bet",
  "3-bet": "3bet",
  "3b": "3bet",
  "4bet": "4bet",
  "4-bet": "4bet",
  "4b": "4bet",
  squeeze: "squeeze",
  sq: "squeeze",
};

const ALIAS_POSICION: Record<string, Posicion> = {
  UTG: "UTG",
  EP: "UTG",
  MP: "MP",
  HJ: "MP",
  CO: "CO",
  BTN: "BTN",
  BU: "BTN",
  BOTON: "BTN",
  "BOTÓN": "BTN",
  SB: "SB",
  CP: "SB",
  BB: "BB",
  CG: "BB",
};

const orden = (p: Posicion): number => POSICIONES.indexOf(p);

const NOMBRE_ACCION: Record<AccionJugable, string> = {
  raise: "Raise",
  limp: "Limp",
  call: "Call",
  "3bet": "3-bet",
  "4bet": "4-bet",
  squeeze: "Squeeze",
};

export const nombreAccion = (a: Accion): string => (a === "fold" ? "Fold" : NOMBRE_ACCION[a]);

/** Texto descriptivo de un spot, para mostrar al jugador. */
export const describirSpot = (s: Pick<Spot, "tipo" | "heroe" | "villano" | "caller">): string => {
  switch (s.tipo) {
    case "RFI":
      return `Abrís desde ${s.heroe} (nadie entró antes)`;
    case "VS_OPEN":
      return `Estás en ${s.heroe} y ${s.villano} abrió`;
    case "VS_3BET":
      return `Abriste desde ${s.heroe} y ${s.villano} te 3-beteó`;
    case "SQUEEZE":
      return `Estás en ${s.heroe}: ${s.villano} abrió y ${s.caller} pagó`;
  }
};

/** Acciones admitidas para un spot concreto (Limp solo en RFI desde SB). */
const accionesDe = (s: Pick<Spot, "tipo" | "heroe">): AccionJugable[] =>
  ACCIONES_POR_TIPO[s.tipo].filter((a) => a !== "limp" || s.heroe === "SB");

const posicion = (texto: string): Posicion | null => ALIAS_POSICION[texto.trim().toUpperCase()] ?? null;

type Encabezado = Pick<Spot, "tipo" | "heroe" | "villano" | "caller" | "id">;

/**
 * Interpreta el encabezado de un spot (lo que va entre corchetes).
 * Formatos:
 *   [RFI CO]
 *   [vs open BTN vs CO]        → soy BTN, abrió CO
 *   [vs 3bet CO vs BTN]        → abrí desde CO, BTN me 3-beteó
 *   [squeeze BB vs CO + BTN]   → soy BB, abrió CO y pagó BTN
 */
const parsearEncabezado = (texto: string): Encabezado | string => {
  const t = texto.trim().replace(/\s+/g, " ");

  let m = /^rfi (\S+)$/i.exec(t);
  if (m) {
    const heroe = posicion(m[1]);
    if (!heroe) return `posición desconocida "${m[1]}"`;
    if (heroe === "BB") return "la BB no puede hacer RFI (siempre hay acción antes)";
    return { tipo: "RFI", heroe, id: `rfi-${heroe.toLowerCase()}` };
  }

  m = /^vs (open|3-?bet) (\S+) vs (\S+)$/i.exec(t);
  if (m) {
    const heroe = posicion(m[2]);
    const villano = posicion(m[3]);
    if (!heroe) return `posición desconocida "${m[2]}"`;
    if (!villano) return `posición desconocida "${m[3]}"`;
    if (heroe === villano) return "el héroe y el villano no pueden estar en la misma posición";
    if (m[1].toLowerCase() === "open") {
      if (orden(villano) > orden(heroe)) return `${villano} no puede abrir antes que ${heroe} (actúa después)`;
      return {
        tipo: "VS_OPEN",
        heroe,
        villano,
        id: `vsopen-${heroe.toLowerCase()}-vs-${villano.toLowerCase()}`,
      };
    }
    if (heroe === "BB") return "la BB no puede abrir y recibir un 3-bet en este formato";
    if (orden(villano) < orden(heroe)) {
      return `${villano} actúa antes que ${heroe}: no puede 3-betear una apertura de ${heroe}`;
    }
    return {
      tipo: "VS_3BET",
      heroe,
      villano,
      id: `vs3bet-${heroe.toLowerCase()}-vs-${villano.toLowerCase()}`,
    };
  }

  m = /^squeeze (\S+) vs (\S+) ?\+ ?(\S+)$/i.exec(t);
  if (m) {
    const heroe = posicion(m[1]);
    const villano = posicion(m[2]);
    const caller = posicion(m[3]);
    if (!heroe || !villano || !caller) return "alguna de las posiciones no es válida";
    if (!(orden(villano) < orden(caller) && orden(caller) < orden(heroe))) {
      return "el orden debe ser: quien abre, después quien paga, después el héroe";
    }
    return {
      tipo: "SQUEEZE",
      heroe,
      villano,
      caller,
      id: `squeeze-${heroe.toLowerCase()}-vs-${villano.toLowerCase()}-${caller.toLowerCase()}`,
    };
  }

  return "no reconozco este encabezado. Ejemplos válidos: [RFI CO], [vs open BTN vs CO], [vs 3bet CO vs BTN], [squeeze BB vs CO + BTN]";
};

/** "A5o:50", "A5o 50%", "A5o:0.5" → { expresion: "A5o", peso: 50 } */
const parsearToken = (token: string): { expresion: string; peso: number } | string => {
  const t = token.trim();
  const m = /^(.+?)(?:\s*[:@]\s*|\s+)(\d+(?:[.,]\d+)?)\s*%?$/.exec(t);
  if (!m) return { expresion: t, peso: 100 };
  let peso = Number(m[2].replace(",", "."));
  if (peso > 0 && peso < 1 && m[2].includes(".")) peso *= 100; // 0.5 → 50
  if (!(peso >= 0 && peso <= 100)) return `"${t}": la frecuencia debe estar entre 0 y 100`;
  return { expresion: m[1], peso: Math.round(peso * 100) / 100 };
};

type SpotEnConstruccion = Encabezado & {
  linea: number;
  frecuencias: Map<string, Map<Accion, number>>;
};

export const parsearArchivoRangos = (contenido: string, nivel: string): ResultadoParseo => {
  const errores: Problema[] = [];
  const avisos: Problema[] = [];
  const meta: Record<string, { valor: string; linea: number }> = {};
  const spots: SpotEnConstruccion[] = [];
  let actual: SpotEnConstruccion | null = null;
  // Tras un encabezado con error se ignoran sus líneas hasta el próximo spot,
  // para no generar errores en cascada.
  let saltarHastaProximoSpot = false;

  contenido.split(/\r?\n/).forEach((crudo, i) => {
    const linea = i + 1;
    const texto = crudo.replace(/#.*$/, "").trim();
    if (!texto) return;

    const enc = /^\[(.*)\]$/.exec(texto);
    if (enc) {
      saltarHastaProximoSpot = false;
      const r = parsearEncabezado(enc[1]);
      if (typeof r === "string") {
        errores.push({ linea, mensaje: `Encabezado [${enc[1]}]: ${r}` });
        actual = null;
        saltarHastaProximoSpot = true;
        return;
      }
      const repetido = spots.find((s) => s.id === r.id);
      if (repetido) {
        errores.push({ linea, mensaje: `El spot [${enc[1]}] ya estaba definido en la línea ${repetido.linea}` });
        actual = null;
        saltarHastaProximoSpot = true;
        return;
      }
      actual = { ...r, linea, frecuencias: new Map() };
      spots.push(actual);
      return;
    }

    if (saltarHastaProximoSpot) return;

    const kv = /^([^:]+):(.*)$/.exec(texto);
    if (!kv) {
      errores.push({ linea, mensaje: `No entiendo esta línea: "${texto}". Debe ser "Acción: manos" o un encabezado [ ... ]` });
      return;
    }
    const clave = kv[1].trim().toLowerCase();
    const valor = kv[2].trim();

    if (!actual) {
      if (["titulo", "título", "estado", "fuente", "formato"].includes(clave)) {
        meta[clave.replace("í", "i")] = { valor, linea };
      } else {
        errores.push({ linea, mensaje: `"${kv[1].trim()}" no es un dato válido antes del primer spot (usá titulo, estado, fuente o formato)` });
      }
      return;
    }

    const accion = ALIAS_ACCION[clave.replace(/\s+/g, "")];
    if (!accion) {
      errores.push({ linea, mensaje: `Acción desconocida "${kv[1].trim()}"` });
      return;
    }
    if (accion !== "fold" && !accionesDe(actual).includes(accion)) {
      errores.push({
        linea,
        mensaje: `"${nombreAccion(accion)}" no es una acción posible en este spot. Opciones: ${accionesDe(actual).map(nombreAccion).join(", ")}, Fold`,
      });
      return;
    }
    if (!valor) return;

    for (const token of valor.split(",")) {
      if (!token.trim()) continue;
      const tk = parsearToken(token);
      if (typeof tk === "string") {
        errores.push({ linea, mensaje: tk });
        continue;
      }
      let manos: string[];
      try {
        manos = expandirExpresion(tk.expresion);
      } catch (e) {
        errores.push({ linea, mensaje: (e as Error).message });
        continue;
      }
      for (const mano of manos) {
        if (!esManoValida(mano)) {
          errores.push({ linea, mensaje: `"${mano}" no es una mano válida` });
          continue;
        }
        const porAccion = actual.frecuencias.get(mano) ?? new Map<Accion, number>();
        if (porAccion.has(accion)) {
          errores.push({ linea, mensaje: `${mano} aparece dos veces en ${nombreAccion(accion)}` });
          continue;
        }
        porAccion.set(accion, tk.peso);
        actual.frecuencias.set(mano, porAccion);
      }
    }
  });

  // Metadatos obligatorios
  for (const campo of ["titulo", "estado", "fuente"]) {
    if (!meta[campo]) errores.push({ linea: 1, mensaje: `Falta el dato "${campo}:" al principio del archivo` });
  }
  const estado = meta.estado?.valor.toLowerCase();
  if (estado && !["provisorio", "a confirmar", "validado"].includes(estado)) {
    errores.push({ linea: meta.estado.linea, mensaje: 'El estado debe ser "provisorio", "a confirmar" o "validado"' });
  }
  if (spots.length === 0) errores.push({ linea: 1, mensaje: "El archivo no tiene ningún spot" });

  // Construir estrategias y validar sumas
  const spotsFinales: Spot[] = spots.map((s) => {
    const estrategia: Record<string, EstrategiaMano> = {};
    const usadas = new Set<AccionJugable>();
    for (const [mano, porAccion] of s.frecuencias) {
      let suma = 0;
      const em: EstrategiaMano = {};
      for (const [acc, peso] of porAccion) {
        suma += peso;
        if (acc !== "fold" && peso > 0) {
          em[acc] = peso;
          usadas.add(acc);
        }
      }
      if (suma > 100.001) {
        errores.push({ linea: s.linea, mensaje: `[${s.id}] ${mano}: las frecuencias suman ${suma}% (máximo 100%)` });
      }
      const fold = porAccion.get("fold");
      if (fold !== undefined && Math.abs(suma - 100) > 0.001) {
        avisos.push({ linea: s.linea, mensaje: `[${s.id}] ${mano}: tiene Fold explícito pero las frecuencias suman ${suma}%` });
      }
      if (Object.keys(em).length) estrategia[mano] = em;
    }
    if (Object.keys(estrategia).length === 0) {
      avisos.push({ linea: s.linea, mensaje: `[${s.id}] no tiene ninguna mano: todo sería fold` });
    }
    const acciones = ACCIONES_POR_TIPO[s.tipo].filter((a) => a !== "limp" || usadas.has("limp"));
    return {
      id: s.id,
      tipo: s.tipo,
      heroe: s.heroe,
      ...(s.villano ? { villano: s.villano } : {}),
      ...(s.caller ? { caller: s.caller } : {}),
      acciones,
      estrategia,
      linea: s.linea,
    };
  });

  if (errores.length) return { archivo: null, errores, avisos };

  const archivo: ArchivoRangos = {
    nivel,
    titulo: meta.titulo.valor,
    estado: estado as EstadoRangos,
    fuente: meta.fuente.valor,
    formato: meta.formato?.valor ?? "6-max cash · 100bb",
    spots: spotsFinales,
  };
  return { archivo, errores, avisos };
};
