// Qué clases de la escuela corresponden a cada situación del trainer.
// Son slugs de posts de atrpoker.com; título, miniatura y duración se leen de
// WordPress. Para cambiar una recomendación alcanza con cambiar el slug.
import type { Spot } from "./rangos/tipos";

export type Video = { slug: string; titulo: string; duracion: string | null; coach: string | null; miniatura: string | null };

const RFI_CON_POSICION = [
  "juego-post-flop-srp-ip-estrategia-en-el-flop-parte-4",
  "c-bet-flop-y-turn-estrategias",
  "juego-vs-fishes-part-1",
  "lenguaje-clave-posiciones-y-terminos-del-poker-parte-3",
];
const RFI_SIN_POSICION = [
  "juego-oop-as-pfr-teoria",
  "juego-oop-as-pfr-ejemplos",
  "c-bet-flop-y-turn-estrategias",
  "lenguaje-clave-posiciones-y-terminos-del-poker-parte-3",
];
const RFI_SB = ["sb-vs-bb-teoria", "juego-oop-as-pfr-teoria", "juego-oop-as-pfr-ejemplos", "c-bet-flop-y-turn-estrategias"];
const TRES_BET_IP = [
  "3-bet-pots-ip-teoria",
  "3-bet-pots-ip-ejemplos",
  "3bet-pots-con-iniciativa-parte-7",
  "call-4-bet-pots-teoria-y-ejemplos",
];
const TRES_BET_OOP = [
  "3-bet-pots-oop-teoria",
  "3-bet-pots-oop-ejemplos",
  "revision-grupal-coach-straussj-ft-blueghost-3bet-pots-oop",
  "call-4-bet-pots-teoria-y-ejemplos",
];
const DEFENSA_BB = [
  "defensa-bb-teoria",
  "revision-grupal-def-de-bb-pt1-coach-blueghost",
  "revision-grupal-def-de-bb-pt2-coach-blueghost",
  "defensa-bb-ejemplos",
];
const DEFENSA_BB_VS_SB = ["sb-vs-bb-teoria", "defensa-bb-teoria", "revision-grupal-defensa-de-bb-coach-blueghost", "3-bet-pots-ip-teoria"];
const VS_3BET_IP = [
  "call-3-bet-pots-teoria",
  "call-3-bet-pots-ejemplos",
  "call-en-3bet-pots-parte-8",
  "revision-grupal-coach-straussj-ft-blueghost-pt1-4bet-pots",
];
const VS_3BET_OOP = [
  "call-3bet-pots-opp",
  "call-3-bet-pots-teoria",
  "call-en-3bet-pots-parte-8",
  "revision-grupal-coach-straussj-ft-blueghost-pt1-4bet-pots",
];
const SQUEEZE = ["sqz-pots-teoria", "sqz-pots-ejemplos", "overcalls", "botes-multiway-vs-regs-teoria"];

export const SLUGS_VIDEOS = [
  ...new Set(
    [RFI_CON_POSICION, RFI_SIN_POSICION, RFI_SB, TRES_BET_IP, TRES_BET_OOP, DEFENSA_BB, DEFENSA_BB_VS_SB, VS_3BET_IP, VS_3BET_OOP, SQUEEZE].flat(),
  ),
];

/** Slugs recomendados para una situación, del más al menos relacionado. */
export const videosDe = (spot: Spot): string[] => {
  const { tipo, heroe, villano } = spot;
  if (tipo === "SQUEEZE") return SQUEEZE;
  if (tipo === "RFI") return heroe === "SB" ? RFI_SB : heroe === "CO" || heroe === "BTN" ? RFI_CON_POSICION : RFI_SIN_POSICION;
  if (tipo === "VS_OPEN") {
    if (heroe === "BB") return villano === "SB" ? DEFENSA_BB_VS_SB : DEFENSA_BB;
    return heroe === "SB" ? TRES_BET_OOP : TRES_BET_IP;
  }
  const conPosicion = villano === "SB" || (villano === "BB" && heroe !== "SB");
  return conPosicion ? VS_3BET_IP : VS_3BET_OOP;
};
