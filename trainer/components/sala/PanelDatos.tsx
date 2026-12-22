"use client";

import { useMemo } from "react";
import Link from "next/link";
import { POSICIONES, type ArchivoRangos, type TipoSpot } from "@trainer/lib/rangos/tipos";
import { describirSpot } from "@trainer/lib/rangos/parser";
import type { Progreso } from "@trainer/lib/entrenador/progreso";
import { precision, resumir, spotsMasDificiles, type Conteo } from "@trainer/lib/entrenador/estadisticas";

type Props = {
  progreso: Progreso | null;
  rangos: ArchivoRangos;
  nombreNivel: string;
  /** Momento en que el jugador se sentó a la mesa. */
  desde: number;
  pendientes: number;
  onRepasar: () => void;
};

const TIPOS: { tipo: TipoSpot; nombre: string }[] = [
  { tipo: "RFI", nombre: "Abrir (RFI)" },
  { tipo: "VS_OPEN", nombre: "vs Open" },
  { tipo: "VS_3BET", nombre: "vs 3-bet" },
  { tipo: "SQUEEZE", nombre: "Squeeze" },
];
const color = (p: number) => (p >= 85 ? "#2fd673" : p >= 65 ? "#f2c14e" : "#ff4b55");

export function PanelDatos({ progreso, rangos, nombreNivel, desde, pendientes, onRepasar }: Props) {
  const historial = useMemo(() => (progreso?.historial ?? []).filter((r) => r.nivel === rangos.nivel), [progreso, rangos.nivel]);
  const total = useMemo(() => resumir(historial), [historial]);
  const sesion = useMemo(() => resumir(historial.filter((r) => r.ts >= desde)), [historial, desde]);
  const dificiles = useMemo(() => {
    const porId = new Map(rangos.spots.map((s) => [s.id, s]));
    return spotsMasDificiles(total, 3, 3).flatMap((d) => {
      const spot = porId.get(d.spotId);
      return spot && d.precision < 100 ? [{ ...d, spot }] : [];
    });
  }, [total, rangos.spots]);

  if (total.total.manos === 0) {
    return <p className="text-base font-medium text-white/80">Jugá tu primera mano y acá vas a ver cómo venís en {nombreNivel}.</p>;
  }
  return (
    <div className="space-y-6">
      <Marcador titulo="Esta sesión" conteo={sesion.total} mejorRacha={sesion.mejorRacha} />
      <Marcador titulo={`Todo ${nombreNivel}`} conteo={total.total} mejorRacha={total.mejorRacha} />

      <section className="space-y-2.5">
        <h3 className="text-sm font-medium text-white/55">Por situación</h3>
        {TIPOS.filter((t) => rangos.spots.some((s) => s.tipo === t.tipo)).map((t) => (
          <Fila key={t.tipo} nombre={t.nombre} conteo={total.porTipo.get(t.tipo)} />
        ))}
      </section>
      <section className="space-y-2.5">
        <h3 className="text-sm font-medium text-white/55">Por posición</h3>
        {POSICIONES.map((p) => (
          <Fila key={p} nombre={p} conteo={total.porPosicion.get(p)} />
        ))}
      </section>

      {dificiles.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-white/55">Donde más fallás</h3>
          <ul className="mt-1 space-y-1.5">
            {dificiles.map((d) => (
              <li key={d.spotId} className="flex justify-between gap-3 font-medium leading-tight">
                <span>{describirSpot(d.spot)}</span>
                <span className="tabular-nums" style={{ color: color(d.precision) }}>{d.precision}%</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pendientes > 0 && (
        <button type="button" onClick={onRepasar} className="boton-accion !min-h-11 w-full !text-base" style={{ "--tono": "#148a45" } as React.CSSProperties}>
          Repasar {pendientes} {pendientes === 1 ? "error" : "errores"}
        </button>
      )}
      <Link href="/estadisticas" className="block text-center font-bold text-[#f2c14e] underline-offset-4 hover:underline">
        Ver estadísticas completas
      </Link>
    </div>
  );
}

function Marcador({ titulo, conteo, mejorRacha }: { titulo: string; conteo: Conteo; mejorRacha: number }) {
  const p = precision(conteo);
  return (
    <section>
      <h3 className="text-sm font-medium text-white/55">{titulo}</h3>
      <dl className="mt-1 grid grid-cols-3 tabular-nums">
        {[
          ["manos", conteo.manos],
          ["aciertos", p === null ? "–" : `${p}%`],
          ["mejor racha", mejorRacha],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse">
            <dt className="text-sm font-medium text-white/70">{k}</dt>
            <dd className="text-3xl font-bold leading-none">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Fila({ nombre, conteo }: { nombre: string; conteo?: Conteo }) {
  const p = conteo ? precision(conteo) : null;
  return (
    <div className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-2 text-[15px] font-medium leading-none">
      <span>{nombre}</span>
      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-white/10">
        {p !== null && <span className="block h-full rounded-full" style={{ width: `${Math.max(p, 3)}%`, background: color(p) }} />}
      </span>
      <span className="text-right tabular-nums text-white/80">{p === null ? "–" : `${p}%`}</span>
    </div>
  );
}
