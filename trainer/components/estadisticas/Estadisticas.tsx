"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { POSICIONES, type ArchivoRangos, type TipoSpot } from "@trainer/lib/rangos/tipos";
import { describirSpot } from "@trainer/lib/rangos/parser";
import { evaluar } from "@trainer/lib/entrenador/repartir";
import { useProgreso } from "@trainer/components/ProgresoProvider";
import {
  pendientesDeRepaso,
  precision,
  resumir,
  spotsMasDificiles,
  type Conteo,
} from "@trainer/lib/entrenador/estadisticas";
import { ETIQUETA_ACCION } from "@trainer/lib/entrenador/estilos-accion";
import type { SalaCTA } from "@trainer/lib/salas";
import { CtaSalas } from "@trainer/components/salas/CtaSalas";

type Nivel = { id: string; nombre: string; rangos: ArchivoRangos };

const NOMBRE_TIPO: Record<TipoSpot, string> = {
  RFI: "RFI (abrir)",
  VS_OPEN: "vs Open",
  VS_3BET: "vs 3-bet",
  SQUEEZE: "Squeeze",
};

const color = (p: number | null) =>
  p === null ? "bg-muted" : p >= 85 ? "bg-primary" : p >= 65 ? "bg-amber-500" : "bg-rose-500";

function Barra({ etiqueta, conteo }: { etiqueta: string; conteo?: Conteo }) {
  const p = conteo ? precision(conteo) : null;
  return (
    <li className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{etiqueta}</span>
        <span className="tabular-nums text-muted-foreground">
          {p === null ? "sin manos" : `${p}% · ${conteo!.manos} manos`}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${color(p)}`} style={{ width: `${p ?? 0}%` }} />
      </div>
    </li>
  );
}

function Tarjeta({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{titulo}</p>
      <p className="font-display text-xl font-bold tabular-nums">{valor}</p>
    </div>
  );
}

export function Estadisticas({ niveles, salas }: { niveles: Nivel[]; salas: SalaCTA[] }) {
  const { progreso, borrar, conCuenta } = useProgreso();
  const [nivel, setNivel] = useState<string>(niveles[0].id);

  const datosNivel = niveles.find((n) => n.id === nivel)!;
  const spotPorId = useMemo(() => new Map(datosNivel.rangos.spots.map((s) => [s.id, s])), [datosNivel]);
  const resumen = useMemo(() => resumir(progreso?.historial ?? [], nivel), [progreso, nivel]);
  const dificiles = useMemo(() => spotsMasDificiles(resumen), [resumen]);
  const pendientes = useMemo(
    () => pendientesDeRepaso(progreso?.historial ?? [], nivel).filter((p) => spotPorId.has(p.spotId)),
    [progreso, nivel, spotPorId],
  );

  if (!progreso) return <div className="h-64 animate-pulse rounded-xl bg-secondary" aria-label="Cargando…" />;

  const p = precision(resumen.total);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Inicio
        </Link>
        <h1 className="text-lg">Tus estadísticas</h1>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1" role="tablist" aria-label="Nivel">
        {niveles.map((n) => (
          <button
            key={n.id}
            type="button"
            role="tab"
            aria-selected={nivel === n.id}
            onClick={() => setNivel(n.id)}
            className={`rounded-lg py-2 text-sm font-semibold ${nivel === n.id ? "bg-background text-foreground" : "text-muted-foreground"}`}
          >
            {n.nombre}
          </button>
        ))}
      </div>

      {resumen.total.manos === 0 ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Todavía no jugaste manos en {datosNivel.nombre}.</p>
          <Link
            href={`/entrenar/${nivel}`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 font-bold text-primary-foreground"
          >
            Empezar a practicar
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Tarjeta titulo="Manos" valor={String(resumen.total.manos)} />
            <Tarjeta titulo="Aciertos" valor={p === null ? "–" : `${p}%`} />
            <Tarjeta titulo="Mejor racha" valor={String(resumen.mejorRacha)} />
          </div>

          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base">Repaso de errores</h2>
              <span className="text-sm text-muted-foreground">{pendientes.length} pendientes</span>
            </div>
            {pendientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tenés errores sin corregir. 👏</p>
            ) : (
              <>
                <ul className="divide-y divide-border text-sm">
                  {pendientes.slice(0, 8).map((e) => {
                    const spot = spotPorId.get(e.spotId)!;
                    const ev = evaluar(spot, e.mano, e.accion);
                    return (
                      <li key={`${e.spotId}|${e.mano}`} className="py-2">
                        <p className="font-semibold">
                          {e.mano} <span className="font-normal text-muted-foreground">· {describirSpot(spot)}</span>
                        </p>
                        <p className="text-muted-foreground">
                          Elegiste <span className="text-rose-400">{ETIQUETA_ACCION[e.accion]}</span> · correcto:{" "}
                          <span className="text-primary">
                            {ev.mejores.map((a) => `${ETIQUETA_ACCION[a]} ${ev.frecuencias[a]}%`).join(" / ")}
                          </span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
                {pendientes.length > 8 && (
                  <p className="text-xs text-muted-foreground">y {pendientes.length - 8} más…</p>
                )}
                <Link
                  href={`/entrenar/${nivel}?repaso=1`}
                  className="flex min-h-12 items-center justify-center rounded-xl bg-sky-500 font-bold text-white"
                >
                  Repasar mis errores
                </Link>
              </>
            )}
          </section>

          {dificiles.length > 0 && (
            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 className="text-base">Donde más fallás</h2>
              <ul className="space-y-3">
                {dificiles
                  .filter((d) => spotPorId.has(d.spotId))
                  .map((d) => (
                    <Barra key={d.spotId} etiqueta={describirSpot(spotPorId.get(d.spotId)!)} conteo={d} />
                  ))}
              </ul>
              <p className="text-xs text-muted-foreground">Situaciones con al menos 5 manos jugadas.</p>
            </section>
          )}

          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-base">Por tipo de situación</h2>
            <ul className="space-y-3">
              {(Object.keys(NOMBRE_TIPO) as TipoSpot[])
                .filter((t) => datosNivel.rangos.spots.some((s) => s.tipo === t))
                .map((t) => (
                <Barra key={t} etiqueta={NOMBRE_TIPO[t]} conteo={resumen.porTipo.get(t)} />
              ))}
            </ul>
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-base">Por tu posición</h2>
            <ul className="space-y-3">
              {POSICIONES.map((pos) => (
                <Barra key={pos} etiqueta={pos} conteo={resumen.porPosicion.get(pos)} />
              ))}
            </ul>
          </section>

          <Link
            href={`/entrenar/${nivel}`}
            className="flex min-h-12 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground"
          >
            Seguir practicando
          </Link>

          <CtaSalas
            salas={salas}
            ubicacion="estadisticas"
            titulo={p !== null && p >= 80 ? "Tu preflop está sólido: llevalo a la mesa" : "Cuando estés listo, a la mesa"}
            texto="Jugá cash en salas con rakeback exclusivo de ATR."
          />
        </>
      )}

      {progreso.manosTotales > 0 && (
        <button
          type="button"
          onClick={() => {
            const msj = conCuenta
              ? "¿Borrar todo tu progreso del trainer (también el guardado en tu cuenta)? No se puede deshacer."
              : "¿Borrar todo tu progreso guardado en este dispositivo? No se puede deshacer.";
            if (window.confirm(msj)) borrar();
          }}
          className="w-full text-center text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          {conCuenta ? "Borrar mi progreso del trainer" : "Borrar mi progreso en este dispositivo"}
        </button>
      )}
    </div>
  );
}
