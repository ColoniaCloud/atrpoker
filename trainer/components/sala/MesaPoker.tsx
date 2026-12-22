"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Carta } from "@trainer/lib/entrenador/repartir";
import { estadoMesa, formatearBB, guionDe, montoDe, STACK_INICIAL, type EstadoAsiento } from "@trainer/lib/entrenador/guion";
import { ETIQUETA_ACCION } from "@trainer/lib/entrenador/estilos-accion";
import { POSICIONES, type Accion, type Posicion, type Spot } from "@trainer/lib/rangos/tipos";
import { Pano } from "./Pano";
import { NaipeDorso, NaipeFrente } from "./Naipe";
import { Fichas } from "./Fichas";
import { geometria, type Punto } from "./geometria";
import { useMedida } from "./useMedida";

/** Tiempos de la mano, en milisegundos. */
const ENTRE_CARTAS = 45;
const VIAJE_CARTA = 260;
const REPARTO = ENTRE_CARTAS * 12 + VIAJE_CARTA;
const PAUSA_FOLD = 190;
const PAUSA_APUESTA = 430;

export type ManoEnMesa = { id: number; spot: Spot; cartas: [Carta, Carta] };

type Props = {
  mano: ManoEnMesa;
  rapido: boolean;
  /** Acción elegida por el héroe, cuando ya respondió. */
  elegida: Accion | null;
  acierto: boolean | null;
  onTurno: () => void;
};

/** Avanza el guion paso a paso. Devuelve cuántos pasos ya ocurrieron (-1 mientras se reparte). */
const useGuion = (mano: ManoEnMesa, rapido: boolean, onTurno: () => void) => {
  const pasos = useMemo(() => guionDe(mano.spot), [mano.spot]);
  const [avance, setAvance] = useState({ id: mano.id, hechos: rapido ? pasos.length : -1 });
  const hechos = avance.id === mano.id ? avance.hechos : rapido ? pasos.length : -1;

  useEffect(() => {
    if (hechos >= pasos.length) {
      onTurno();
      return;
    }
    const previo = hechos > 0 ? pasos[hechos - 1] : null;
    const espera = rapido ? 0 : hechos < 0 ? REPARTO : previo && previo.accion !== "fold" ? PAUSA_APUESTA : PAUSA_FOLD;
    const t = setTimeout(() => setAvance({ id: mano.id, hechos: rapido ? pasos.length : hechos + 1 }), espera);
    return () => clearTimeout(t);
  }, [hechos, pasos, rapido, mano.id, onTurno]);

  const saltar = () => setAvance({ id: mano.id, hechos: pasos.length });
  return { pasos, hechos, saltar };
};

const TONO: Partial<Record<Accion, string>> = {
  call: "bg-[#12873f]",
  limp: "bg-[#12873f]",
  raise: "bg-marca",
  "3bet": "bg-marca",
  "4bet": "bg-marca",
  squeeze: "bg-marca",
};

function Avatar({ fuera }: { fuera: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={`avatar ${fuera ? "asiento-fuera" : ""}`}>
      <circle cx="20" cy="20" r="20" fill="#1b2d37" />
      <circle cx="20" cy="14.5" r="7" fill="#5d7785" />
      <path d="M5.5 34c1.8-7.5 7.5-10.5 14.5-10.5S32.7 26.5 34.5 34A20 20 0 0 1 20 40 20 20 0 0 1 5.5 34Z" fill="#5d7785" />
    </svg>
  );
}

function Placa({ pos, estado, turno, heroe, acierto }: { pos: Posicion; estado: EstadoAsiento; turno: boolean; heroe: boolean; acierto: boolean | null }) {
  const { accion, apuesta } = estado;
  const foldeo = accion === "fold";
  const borde = acierto === true ? "placa-bien" : acierto === false ? "placa-mal" : turno ? "placa-turno" : "";
  return (
    <div className={`asiento ${foldeo && !heroe ? "asiento-fuera" : ""}`}>
      <div className={`placa ${borde}`}>
        <span className="placa-pos">{pos}</span>
        <span className="placa-stack">{formatearBB(STACK_INICIAL - apuesta)}</span>
        <AnimatePresence>
          {accion && (
            <motion.span
              key={accion}
              initial={{ opacity: 0, y: 4, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className={`placa-accion ${TONO[accion] ?? "bg-[#33434c]"}`}
            >
              {ETIQUETA_ACCION[accion]}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function MesaPoker({ mano, rapido: rapidoElegido, elegida, acierto, onTurno }: Props) {
  const [ref, medida] = useMedida<HTMLDivElement>();
  const reducido = useReducedMotion() ?? false;
  const rapido = rapidoElegido || reducido;
  const { spot, cartas } = mano;
  const { pasos, hechos, saltar } = useGuion(mano, rapido, onTurno);
  const enTurno = hechos >= pasos.length;

  const { asientos, bote } = useMemo(() => {
    const previos = pasos.slice(0, Math.max(0, hechos));
    return estadoMesa(elegida ? [...previos, { pos: spot.heroe, accion: elegida, monto: elegida === "fold" ? estadoMesa(previos).asientos[spot.heroe].apuesta : montoDe(spot, elegida) }] : previos);
  }, [pasos, hechos, elegida, spot]);

  const iHeroe = POSICIONES.indexOf(spot.heroe);
  const sitioDe = (pos: Posicion) => (POSICIONES.indexOf(pos) - iHeroe + POSICIONES.length) % POSICIONES.length;
  const actuando = enTurno ? (elegida ? null : spot.heroe) : hechos >= 0 ? pasos[hechos].pos : null;

  const g = medida ? geometria(medida.w, medida.h) : null;

  return (
    <div
      ref={ref}
      className="relative min-h-0 min-w-0 flex-1 select-none overflow-hidden"
      style={g ? ({ "--u": `${g.u}px`, "--carta-heroe": g.cartaHeroe } as React.CSSProperties) : undefined}
      onClick={enTurno ? undefined : saltar}
    >
      {g && (
        <>
          <div className="absolute" style={g.mesa}>
            <Pano />
          </div>

          <Colocado en={g.bote}>
            <span className="bote">
              Bote <strong>{formatearBB(bote)}</strong>
            </span>
          </Colocado>

          {/* El botón de dealer se desliza de asiento en asiento entre una mano y la siguiente. */}
          <motion.div
            aria-hidden
            className="absolute left-0 top-0 z-10"
            initial={false}
            animate={g.boton[sitioDe("BTN")]}
            transition={{ duration: rapido ? 0 : 0.35, ease: "easeInOut" }}
          >
            <span className="boton-dealer">D</span>
          </motion.div>

          {/* Capas de cada asiento: avatar, cartas (más abajo) y placa por encima. */}
          {POSICIONES.filter((pos) => pos !== spot.heroe).map((pos) => (
            <Colocado key={`avatar-${sitioDe(pos)}`} en={g.asientos[sitioDe(pos)]} z={5}>
              <Avatar fuera={asientos[pos].accion === "fold"} />
            </Colocado>
          ))}
          {POSICIONES.map((pos) => {
            const heroe = pos === spot.heroe;
            return (
              <Colocado key={pos} en={g.asientos[sitioDe(pos)]} z={25}>
                <Placa pos={pos} estado={asientos[pos]} turno={actuando === pos} heroe={heroe} acierto={heroe ? acierto : null} />
              </Colocado>
            );
          })}

          <AnimatePresence>
            {POSICIONES.map((pos) => {
              const sitio = sitioDe(pos);
              const heroe = pos === spot.heroe;
              // Se reparte empezando por la SB, como en una mesa real.
              const orden = (POSICIONES.indexOf(pos) + 2) % POSICIONES.length;
              const foldeo = asientos[pos].accion === "fold";
              if (foldeo && !heroe) return null;
              return [0, 1].map((n) => (
                <CartaEnMesa
                  key={`${mano.id}-${pos}-${n}`}
                  indice={n}
                  carta={heroe ? cartas[n] : null}
                  destino={g.asientos[sitio]}
                  centro={g.centro}
                  u={g.u}
                  retraso={rapido ? 0 : (orden + n * POSICIONES.length) * ENTRE_CARTAS}
                  quieto={rapido}
                  descartada={heroe && foldeo}
                  anchoHeroe={g.cartaHeroe}
                />
              ));
            })}
          </AnimatePresence>

          <AnimatePresence>
            {POSICIONES.filter((pos) => asientos[pos].apuesta > 0).map((pos) => {
              const sitio = sitioDe(pos);
              const destino = g.apuestas[sitio];
              return (
                <motion.div
                  key={`${mano.id}-${pos}`}
                  className="absolute left-0 top-0 z-20"
                  initial={rapido ? false : { ...g.asientos[sitio], opacity: 0 }}
                  animate={{ ...destino, opacity: 1 }}
                  exit={rapido ? { opacity: 0, transition: { duration: 0 } } : { ...g.bote, opacity: 0, transition: { duration: 0.28 } }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                >
                  {/* La clave por monto vuelve a "tirar" las fichas cuando sube la apuesta. */}
                  <motion.div
                    key={asientos[pos].apuesta}
                    initial={rapido ? false : { x: (g.asientos[sitio].x - destino.x) * 0.6, y: (g.asientos[sitio].y - destino.y) * 0.6 }}
                    animate={{ x: 0, y: 0 }}
                    transition={{ duration: 0.26, ease: "easeOut" }}
                  >
                    <Fichas monto={asientos[pos].apuesta} />
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

function Colocado({ en, z = 10, children }: { en: Punto; z?: number; children: React.ReactNode }) {
  return (
    <div className="absolute left-0 top-0" style={{ transform: `translate(${en.x}px, ${en.y}px)`, zIndex: z }}>
      {children}
    </div>
  );
}

type PropsCarta = {
  indice: number;
  carta: Carta | null;
  destino: Punto;
  centro: Punto;
  u: number;
  retraso: number;
  quieto: boolean;
  descartada: boolean;
  /** Ancho de las cartas del héroe, en unidades de diseño. */
  anchoHeroe: number;
};

function CartaEnMesa({ indice, carta, destino, centro, u, retraso, quieto, descartada, anchoHeroe }: PropsCarta) {
  const lado = indice === 0 ? -1 : 1;
  const reposo = carta
    ? { x: destino.x + lado * anchoHeroe * 0.5 * u, y: destino.y - (anchoHeroe * 0.7 + (descartada ? 7 : 4.8)) * u, rotate: lado * 4 }
    : { x: destino.x + lado * 2.7 * u, y: destino.y - 5.4 * u, rotate: lado * 7 };
  const entrada = { duration: VIAJE_CARTA / 1000, delay: retraso / 1000, ease: "easeOut" as const };
  // El retraso es solo para el reparto: después, los cambios (foldear, redimensionar) son inmediatos.
  const [repartida, setRepartida] = useState(quieto);
  return (
    <motion.div
      className={`absolute left-0 top-0 ${carta ? "z-20" : "z-[15]"}`}
      initial={quieto ? false : { ...centro, rotate: 180, scale: 0.5, opacity: 0 }}
      animate={{ ...reposo, scale: 1, opacity: descartada ? 0.5 : 1 }}
      exit={{ ...centro, rotate: 120, scale: 0.6, opacity: 0, transition: { duration: quieto ? 0 : 0.24 } }}
      transition={repartida ? { duration: 0.2 } : entrada}
      onAnimationComplete={() => setRepartida(true)}
    >
      {carta ? (
        <motion.div
          className="naipe-giro naipe-heroe"
          initial={quieto ? false : { rotateY: 180 }}
          animate={{ rotateY: 0 }}
          transition={{ duration: 0.3, delay: (REPARTO - VIAJE_CARTA) / 1000 }}
        >
          <NaipeFrente carta={carta} />
          <NaipeDorso />
        </motion.div>
      ) : (
        <NaipeDorso />
      )}
    </motion.div>
  );
}
