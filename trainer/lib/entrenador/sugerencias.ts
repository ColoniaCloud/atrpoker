// Asistente de sugerencias. Todo lo numérico sale de los rangos cargados: si el
// coach los cambia, las sugerencias cambian solas. Los textos de concepto son
// criterios generales de cada situación; no agregan jugadas que no estén en las tablas.
import { combos, RANGOS, TODAS_LAS_MANOS, TOTAL_COMBOS } from "../rangos/manos";
import type { Accion, Mano, Posicion, Spot } from "../rangos/tipos";
import { frecuenciasDe, manosPosibles } from "./repartir";
import { ETIQUETA_ACCION } from "./estilos-accion";

export type Sugerencia = {
  /** Idea central de la situación. */
  concepto: string;
  /** Qué dice la tabla en números. */
  numeros: string;
  /** Qué mirar en la mano que tocó, sin dar la respuesta. */
  mirar: string;
  /** Manos hermanas de la que tocó y cómo se juegan. Da la respuesta. */
  pista: string;
};

const porcentaje = (n: number) => `${(Math.round(n * 10) / 10).toString().replace(".", ",")}%`;
const pesoDe = (manos: Mano[]) => manos.reduce((s, m) => s + combos(m), 0);

/** Agrupa manos de una misma fila en notación corta: "AQs-A9s, A5s". Reciben el orden de mayor a menor. */
const compactar = (fila: Mano[], elegidas: Set<Mano>): string => {
  const tramos: Mano[][] = [];
  let abierto = false;
  for (const m of fila) {
    if (!elegidas.has(m)) {
      abierto = false;
      continue;
    }
    if (abierto) tramos[tramos.length - 1].push(m);
    else tramos.push([m]);
    abierto = true;
  }
  return tramos.map((t) => (t.length === 1 ? t[0] : `${t[0]}-${t[t.length - 1]}`)).join(", ");
};

/** Las manos "hermanas": todas las parejas, o las que comparten carta alta y tipo (del mismo palo o no). */
const filaDe = (mano: Mano): Mano[] =>
  mano.length === 2
    ? RANGOS.map((r) => `${r}${r}`)
    : RANGOS.slice(RANGOS.indexOf(mano[0] as (typeof RANGOS)[number]) + 1).map((r) => `${mano[0]}${r}${mano[2]}`);

const nombreFila = (mano: Mano): string => {
  if (mano.length === 2) return "Las parejas";
  const alta = mano[0] === "T" ? "10" : mano[0];
  return mano.endsWith("s") ? `Las manos con ${alta} como carta alta, del mismo palo` : `Las manos con ${alta} como carta alta, de distinto palo`;
};

const principal = (spot: Spot, mano: Mano): Accion => {
  const f = frecuenciasDe(spot, mano);
  return (Object.keys(f) as Accion[]).reduce((a, b) => ((f[b] ?? 0) > (f[a] ?? 0) ? b : a));
};

const CONCEPTO_RFI: Record<Posicion, string> = {
  UTG: "Quedan cinco jugadores por hablar, y con cualquiera de los tres primeros vas a jugar sin posición. Es el rango de apertura más cerrado.",
  MP: "Quedan cuatro por hablar. Podés abrir algo más que UTG, pero CO y BTN todavía tienen posición sobre vos.",
  CO: "Solo el botón puede jugar con posición sobre vos. Desde acá la apertura se ensancha de verdad.",
  BTN: "Vas a tener posición en todas las calles contra las dos ciegas. Por eso es donde más manos se abren.",
  SB: "Solo queda la BB, pero vas a jugar toda la mano sin posición. Se abre amplio para pelear el bote que ya está puesto.",
  BB: "",
};

const ORDEN_POSTFLOP: Posicion[] = ["SB", "BB", "UTG", "MP", "CO", "BTN"];
const tienePosicion = (a: Posicion, b: Posicion) => ORDEN_POSTFLOP.indexOf(a) > ORDEN_POSTFLOP.indexOf(b);

const concepto = (spot: Spot): string => {
  const { tipo, heroe, villano, caller } = spot;
  if (tipo === "RFI") return CONCEPTO_RFI[heroe];
  if (tipo === "SQUEEZE") {
    return `${villano} abrió y ${caller} solo pagó, así que hay más dinero muerto en el bote. Un squeeze fuerte presiona a los dos a la vez.`;
  }
  if (tipo === "VS_OPEN") {
    if (heroe === "BB") {
      return villano === "SB"
        ? "Ya pusiste 1 BB, cerrás la acción y vas a tener posición sobre la SB. Es la defensa más amplia de todas."
        : `Ya pusiste 1 BB y cerrás la acción: pagar te sale más barato que a nadie. En contra, vas a jugar sin posición contra ${villano}.`;
    }
    if (heroe === "SB") {
      return `Pagar desde la SB te deja sin posición y con la BB todavía por hablar. En estas tablas, contra ${villano} es 3-bet o fold.`;
    }
    return `Tenés posición sobre ${villano}, pero todavía quedan jugadores por hablar. En estas tablas es 3-bet o fold: con la mano que quieras jugar, resubí.`;
  }
  return tienePosicion(heroe, villano!)
    ? `Vas a tener posición sobre ${villano} después del flop. Eso permite pagar más manos que juegan bien en calles posteriores.`
    : `${villano} va a tener posición sobre vos después del flop. Pagar cuesta más, así que hay que elegir mejor con qué seguir.`;
};

const numeros = (spot: Spot, spots: Spot[]): string => {
  const base = manosPosibles(spot, spots);
  const total = spot.tipo === "VS_3BET" ? pesoDe(base) : TOTAL_COMBOS;
  const peso = (a: Accion) => base.reduce((s, m) => s + (combos(m) * (frecuenciasDe(spot, m)[a] ?? 0)) / 100, 0);
  const partes = spot.acciones.map((a) => ({ a, p: (100 * peso(a)) / total })).filter((x) => x.p > 0);
  const jugadas = partes.reduce((s, x) => s + x.p, 0);
  const detalle = partes.map((x) => `${ETIQUETA_ACCION[x.a]} ${porcentaje(x.p)}`).join(" y ");
  if (spot.tipo === "RFI") return `La tabla abre el ${porcentaje(jugadas)} de las manos desde ${spot.heroe}.`;
  if (spot.tipo === "VS_3BET") return `De las manos que abriste, seguís con el ${porcentaje(jugadas)}: ${detalle}.`;
  const rfi = spots.find((s) => s.tipo === "RFI" && s.heroe === spot.villano);
  const abre = rfi ? ` ${spot.villano} abre el ${porcentaje((100 * pesoDe(Object.keys(rfi.estrategia))) / TOTAL_COMBOS)}.` : "";
  if (partes.length === 1) return `La tabla hace ${ETIQUETA_ACCION[partes[0].a]} con el ${porcentaje(jugadas)} de las manos.${abre}`;
  return `La tabla juega el ${porcentaje(jugadas)} de las manos: ${detalle}.${abre}`;
};

const mirar = (mano: Mano, spot: Spot): string => {
  const i = RANGOS.indexOf(mano[0] as (typeof RANGOS)[number]);
  const j = RANGOS.indexOf(mano[1] as (typeof RANGOS)[number]);
  if (i === j) {
    if (i <= 2) return "Pareja premium: la duda no es si jugarla, sino con qué acción sacarle más.";
    if (i <= 6) return "Pareja media: gana a muchas manos ahora, pero en el flop suele aparecer una carta más alta. Pensá qué tan fuerte es el rango rival.";
    return "Pareja chica: su valor principal es ligar un trío. Pensá si la posición y el precio lo justifican.";
  }
  const suited = mano.endsWith("s");
  const juntas = j - i;
  if (i === 0 && j === 1) return "AK bloquea AA y KK del rival: hay menos combinaciones de lo peor que te puede pasar.";
  if (i === 0 && suited && j >= 8) return "As chico del mismo palo: bloquea manos con as del rival y puede armar el color máximo. Fijate cuáles elige la tabla, porque no son todas.";
  if (i === 0) return suited ? "As del mismo palo: importa cuál es la segunda carta, porque muchas veces quedás dominado por un as mejor." : "As de distinto palo: es la mano que más fácil queda dominada. Fijate dónde corta la tabla.";
  if (j <= 4) return suited ? "Dos cartas altas del mismo palo: arman parejas altas, escaleras y color. Compará con las manos que tiene quien ya mostró fuerza." : "Dos cartas altas de distinto palo: parecen fuertes, pero quedan dominadas seguido.";
  if (suited && juntas === 1) return "Conectada del mismo palo: vale por las escaleras y colores que puede armar, más que por sus cartas altas.";
  if (suited && juntas <= 3) return "Del mismo palo y casi conectada: está cerca del límite en muchas situaciones. Mirá tu posición antes que tus cartas.";
  if (suited) return "Del mismo palo pero desconectada: el color solo no alcanza siempre. Depende mucho de la posición.";
  return spot.tipo === "RFI" && (spot.heroe === "BTN" || spot.heroe === "SB")
    ? "De distinto palo y sin dos cartas altas: solo entra en los rangos más amplios. Este es uno de ellos, así que fijate el corte."
    : "De distinto palo y sin dos cartas altas: es de las manos que más cuesta jugar con ganancia.";
};

const pista = (spot: Spot, mano: Mano, spots: Spot[]): string => {
  const posibles = new Set(manosPosibles(spot, spots));
  const fila = filaDe(mano).filter((m) => posibles.has(m));
  const orden: Accion[] = [...spot.acciones, "fold"];
  const grupos = orden
    .map((a) => ({ a, manos: compactar(filaDe(mano), new Set(fila.filter((m) => principal(spot, m) === a))) }))
    .filter((g) => g.manos);
  return `${nombreFila(mano)}: ${grupos.map((g) => `${ETIQUETA_ACCION[g.a]} con ${g.manos}`).join("; ")}.`;
};

export const sugerenciaDe = (spot: Spot, mano: Mano, spots: Spot[]): Sugerencia => ({
  concepto: concepto(spot),
  numeros: numeros(spot, spots),
  mirar: mirar(mano, spot),
  pista: pista(spot, mano, spots),
});

/** Todas las combinaciones situación + mano que puede repartir el trainer. Para verificarlas. */
export const todosLosCasos = (spots: Spot[]): { spot: Spot; mano: Mano }[] =>
  spots.flatMap((spot) => TODAS_LAS_MANOS.filter((m) => manosPosibles(spot, spots).includes(m)).map((mano) => ({ spot, mano })));
