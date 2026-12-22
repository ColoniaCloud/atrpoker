"use client";

import { useMemo, useState } from "react";
import type { Mano, Spot } from "@trainer/lib/rangos/tipos";
import { describirSpot } from "@trainer/lib/rangos/parser";
import { sugerenciaDe } from "@trainer/lib/entrenador/sugerencias";

type Props = { idMano: number; spot: Spot; mano: Mano; spots: Spot[]; respondida: boolean; acierto: boolean };

/** Acompaña cada mano: antes de responder orienta, y después explica cómo se juega esa familia de manos. */
export function PanelSugerencias({ idMano, spot, mano, spots, respondida, acierto }: Props) {
  const s = useMemo(() => sugerenciaDe(spot, mano, spots), [spot, mano, spots]);
  const [pistaDe, setPistaDe] = useState(0);
  const verPista = respondida || pistaDe === idMano;
  return (
    <div aria-live="polite">
      {/* La clave por mano hace que el texto entre de nuevo, para que se note que cambió. */}
      <div key={idMano} className="cambio space-y-5">
      <p className="text-lg font-bold leading-tight">{describirSpot(spot)}</p>
      <Bloque titulo="La situación">{s.concepto}</Bloque>
      <Bloque titulo="Qué dice la tabla">{s.numeros}</Bloque>
      <Bloque titulo={`Qué mirar en ${mano}`}>{s.mirar}</Bloque>
      {verPista ? (
        <div className={`cambio border-l-2 pl-3 ${!respondida ? "border-[#f2c14e]" : acierto ? "border-[#2fd673]" : "border-[#ff4b55]"}`}>
          <Bloque titulo={respondida ? (acierto ? "Bien: así se juega esta familia" : "Para la próxima") : "Pista"}>{s.pista}</Bloque>
        </div>
      ) : (
        <button type="button" onClick={() => setPistaDe(idMano)} className="boton-accion !min-h-11 w-full !text-base" style={{ "--tono": "#3d4c55" } as React.CSSProperties}>
          Ver pista para {mano}
        </button>
      )}
      </div>
    </div>
  );
}

/** Evita que "4-bet" o "AQs-A9s" se partan en dos renglones. */
const sinCortes = (t: string) => t.replace(/-/g, "\u2060-\u2060");

function Bloque({ titulo, children }: { titulo: string; children: string }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-white/55">{titulo}</h3>
      <p className="mt-0.5 text-base font-medium leading-snug text-white/90">{sinCortes(children)}</p>
    </section>
  );
}
