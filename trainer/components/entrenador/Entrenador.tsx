"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Accion, ArchivoRangos, Mano, Spot, TipoSpot } from "@trainer/lib/rangos/tipos";
import { describirSpot } from "@trainer/lib/rangos/parser";
import {
  cartasDe,
  elegirMano,
  elegirSpot,
  evaluar,
  filtrarSpots,
  type Carta as TCarta,
  type Evaluacion,
} from "@trainer/lib/entrenador/repartir";
import { MANOS_SIN_CUENTA } from "@trainer/lib/entrenador/progreso";
import { useProgreso } from "@trainer/components/ProgresoProvider";
import { PedirCuenta } from "@trainer/components/cuenta/PedirCuenta";
import { TarjetaSala } from "@trainer/components/salas/TarjetaSala";
import type { SalaCTA } from "@trainer/lib/salas";
import { registrarEvento } from "@trainer/lib/analitica";

/** Cada cuántas manos aparece una sala con rakeback ATR en el feedback. */
const CADA_MANOS_CTA = 15;
const HITOS_MANOS = [10, 50, 100, 250, 500, 1000];
import { hitoDeRacha, pendientesDeRepaso, type Pendiente } from "@trainer/lib/entrenador/estadisticas";
import { COLOR_ACCION, ETIQUETA_ACCION, TECLA_ACCION } from "@trainer/lib/entrenador/estilos-accion";
import { AvisoRangosProvisorios } from "@trainer/components/AvisoRangosProvisorios";
import { Carta } from "./Carta";
import { Mesa } from "./Mesa";
import { GrillaRango } from "./GrillaRango";

type Reparto = { spot: Spot; mano: Mano; cartas: [TCarta, TCarta] };
type Respuesta = { accion: Accion; evaluacion: Evaluacion };

const FILTROS: { tipo: TipoSpot; etiqueta: string }[] = [
  { tipo: "RFI", etiqueta: "RFI" },
  { tipo: "VS_OPEN", etiqueta: "vs Open" },
  { tipo: "VS_3BET", etiqueta: "vs 3-bet" },
  { tipo: "SQUEEZE", etiqueta: "Squeeze" },
];

const repartir = (spots: Spot[], todos: Spot[]): Reparto => {
  const spot = elegirSpot(spots);
  const mano = elegirMano(spot, todos);
  return { spot, mano, cartas: cartasDe(mano) };
};

/** En modo repaso: una mano de la lista de errores, evitando repetir la actual. */
const repartirRepaso = (pendientes: Pendiente[], spots: Spot[], actual: Reparto | null): Reparto | null => {
  const validos = pendientes.filter((p) => spots.some((s) => s.id === p.spotId));
  if (validos.length === 0) return null;
  const candidatos =
    validos.length > 1 ? validos.filter((p) => !(p.spotId === actual?.spot.id && p.mano === actual?.mano)) : validos;
  const p = candidatos[Math.floor(Math.random() * candidatos.length)];
  const spot = spots.find((s) => s.id === p.spotId)!;
  return { spot, mano: p.mano, cartas: cartasDe(p.mano) };
};

const TEXTO_RESULTADO = {
  correcto: { titulo: "¡Correcto!", clase: "text-primary" },
  mixto: { titulo: "Válida (mano mixta)", clase: "text-sky-400" },
  error: { titulo: "Error", clase: "text-rose-400" },
} as const;

type Props = { rangos: ArchivoRangos; nombreNivel: string; salas: SalaCTA[] };

export function Entrenador({ rangos, nombreNivel, salas }: Props) {
  const [tipos, setTipos] = useState<TipoSpot[]>([]);
  const disponibles = useMemo(() => filtrarSpots(rangos.spots, tipos), [rangos.spots, tipos]);
  // El reparto usa azar: se hace recién en el cliente para evitar diferencias de hidratación.
  const [reparto, setReparto] = useState<Reparto | null>(null);
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const [verRango, setVerRango] = useState(false);
  const { progreso, registrar, conCuenta, sesionLista } = useProgreso();
  const [repaso, setRepaso] = useState(false);
  const [listo, setListo] = useState(false);

  const pendientes = useMemo(
    () => (progreso ? pendientesDeRepaso(progreso.historial, rangos.nivel) : []),
    [progreso, rangos.nivel],
  );
  // Ref para que "siguiente" lea la lista actual sin re-repartir cada vez que cambia.
  const pendientesRef = useRef(pendientes);
  pendientesRef.current = pendientes;
  const repartoRef = useRef(reparto);
  repartoRef.current = reparto;

  // Se reparte recién cuando el progreso está cargado (hace falta para el repaso).
  useEffect(() => {
    if (!progreso || listo) return;
    // Desde Estadísticas se llega con ?repaso=1
    if (new URLSearchParams(window.location.search).get("repaso") === "1") setRepaso(true);
    setListo(true);
  }, [progreso, listo]);

  const siguiente = useCallback(() => {
    setReparto(repaso ? repartirRepaso(pendientesRef.current, rangos.spots, repartoRef.current) : repartir(disponibles, rangos.spots));
    setRespuesta(null);
    setVerRango(false);
  }, [disponibles, repaso, rangos.spots]);

  useEffect(() => {
    if (listo) siguiente();
  }, [siguiente, listo]);

  const empezo = useRef(false);
  const responder = useCallback(
    (accion: Accion) => {
      if (!reparto || respuesta) return;
      if (!empezo.current) {
        empezo.current = true;
        registrarEvento({ nombre: "trainer_empezar", nivel: rangos.nivel });
      }
      const evaluacion = evaluar(reparto.spot, reparto.mano, accion);
      setRespuesta({ accion, evaluacion });
      registrar({
        nivel: rangos.nivel,
        spotId: reparto.spot.id,
        tipo: reparto.spot.tipo,
        heroe: reparto.spot.heroe,
        mano: reparto.mano,
        accion,
        resultado: evaluacion.resultado,
        ts: Date.now(),
      });
    },
    [reparto, respuesta, rangos.nivel, registrar],
  );

  const acciones: Accion[] = reparto ? ["fold", ...reparto.spot.acciones] : [];

  // Límite de manos sin cuenta (no se aplica mientras se resuelve la sesión).
  const manosJugadas = progreso?.manosTotales ?? 0;
  const bloqueado = sesionLista && !conCuenta && manosJugadas >= MANOS_SIN_CUENTA;
  const restantes = MANOS_SIN_CUENTA - manosJugadas;
  const urlVolver = `/entrenar/${rangos.nivel}`;

  // Analítica: hitos de manos, límite sin cuenta y repaso.
  useEffect(() => {
    if (respuesta && HITOS_MANOS.includes(manosJugadas)) {
      registrarEvento({ nombre: "trainer_hito_manos", nivel: rangos.nivel, manos: manosJugadas });
    }
  }, [respuesta, manosJugadas, rangos.nivel]);
  useEffect(() => {
    if (bloqueado) registrarEvento({ nombre: "trainer_limite_sin_cuenta", nivel: rangos.nivel });
  }, [bloqueado, rangos.nivel]);
  useEffect(() => {
    if (repaso) registrarEvento({ nombre: "trainer_repaso", nivel: rangos.nivel });
  }, [repaso, rangos.nivel]);

  // CTA contextual: cada CADA_MANOS_CTA manos, una sala distinta (rotando).
  const salaCta =
    respuesta && !bloqueado && salas.length > 0 && manosJugadas > 0 && manosJugadas % CADA_MANOS_CTA === 0
      ? salas[(manosJugadas / CADA_MANOS_CTA - 1) % salas.length]
      : null;

  // Atajos de teclado para escritorio: F/C/R/3/4/S/L para responder, Espacio/Enter para seguir.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (bloqueado) return;
      if (respuesta && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        siguiente();
        return;
      }
      const accion = acciones.find((a) => TECLA_ACCION[a] === e.key.toLowerCase());
      if (accion && !respuesta) responder(accion);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [acciones, respuesta, responder, siguiente, bloqueado]);

  const toggleTipo = (t: TipoSpot) =>
    setTipos((prev) => {
      const nuevo = prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t];
      // Si el filtro deja sin spots (no debería pasar), volvemos a "todos".
      return filtrarSpots(rangos.spots, nuevo).length ? nuevo : [];
    });

  const precision = progreso && progreso.manosTotales > 0 ? Math.round((100 * progreso.aciertosTotales) / progreso.manosTotales) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 text-sm">
        <Link href="/" className="truncate text-muted-foreground hover:text-foreground">
          ← {nombreNivel}
        </Link>
        <Link href="/estadisticas" aria-label="Ver tus estadísticas" className="shrink-0 rounded-lg px-1 hover:bg-secondary">
        <dl className="flex gap-3 tabular-nums">
          <div className="text-center">
            <dt className="text-[10px] uppercase text-muted-foreground">Manos</dt>
            <dd className="font-semibold">{progreso?.manosTotales ?? 0}</dd>
          </div>
          <div className="text-center">
            <dt className="text-[10px] uppercase text-muted-foreground">Aciertos</dt>
            <dd className="font-semibold">{precision === null ? "–" : `${precision}%`}</dd>
          </div>
          <div className="text-center">
            <dt className="text-[10px] uppercase text-muted-foreground">Racha</dt>
            <dd className="font-semibold">{progreso?.rachaActual ?? 0}</dd>
          </div>
        </dl>
        </Link>
      </div>

      <AvisoRangosProvisorios estado={rangos.estado} fuente={rangos.fuente} />

      {repaso ? (
        <div className="flex items-center justify-between rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-sm">
          <span>
            <strong className="text-sky-300">Repaso de errores</strong>
            <span className="text-muted-foreground"> · quedan {pendientes.length}</span>
          </span>
          <button type="button" onClick={() => setRepaso(false)} className="text-sky-300 underline-offset-2 hover:underline">
            Salir
          </button>
        </div>
      ) : (
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrar situaciones">
        <button
          type="button"
          onClick={() => setTipos([])}
          aria-pressed={tipos.length === 0}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${tipos.length === 0 ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
        >
          Todas
        </button>
        {FILTROS.filter((f) => rangos.spots.some((s) => s.tipo === f.tipo)).map((f) => {
          const activo = tipos.includes(f.tipo);
          return (
            <button
              key={f.tipo}
              type="button"
              onClick={() => toggleTipo(f.tipo)}
              aria-pressed={activo}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${activo ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
            >
              {f.etiqueta}
            </button>
          );
        })}
        {pendientes.length > 0 && (
          <button
            type="button"
            onClick={() => setRepaso(true)}
            className="shrink-0 rounded-full border border-sky-500/50 px-3 py-1.5 text-sm text-sky-300"
          >
            Repasar errores ({pendientes.length})
          </button>
        )}
      </div>
      )}

      {bloqueado && !respuesta ? (
        <PedirCuenta manos={manosJugadas} volverA={urlVolver} />
      ) : !reparto && repaso && listo ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-3xl">🎯</p>
          <h2 className="text-lg">¡No te quedan errores para repasar!</h2>
          <p className="text-sm text-muted-foreground">Cada mano que falles va a aparecer acá hasta que la aciertes.</p>
          <button
            type="button"
            onClick={() => setRepaso(false)}
            className="min-h-12 w-full rounded-xl bg-primary font-bold text-primary-foreground"
          >
            Seguir practicando
          </button>
        </div>
      ) : !reparto ? (
        <div className="aspect-[16/11] animate-pulse rounded-xl bg-secondary" aria-label="Repartiendo…" />
      ) : (
        <>
          <section className="rounded-xl border border-border bg-card p-3">
            <Mesa spot={reparto.spot} />
            <p className="mt-1 text-center text-sm font-medium">{describirSpot(reparto.spot)}</p>
            <div className="mt-3 flex justify-center gap-2">
              <Carta carta={reparto.cartas[0]} />
              <Carta carta={reparto.cartas[1]} />
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {reparto.mano} · 6-max · 100bb
            </p>
          </section>

          {!respuesta ? (
            <div className={`grid gap-2 ${acciones.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}>
              {acciones.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => responder(a)}
                  className="min-h-14 rounded-xl text-base font-bold text-white shadow active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  style={{ background: COLOR_ACCION[a] }}
                >
                  {ETIQUETA_ACCION[a]}
                  <span className="sr-only"> (tecla {TECLA_ACCION[a].toUpperCase()})</span>
                </button>
              ))}
            </div>
          ) : (
            <section aria-live="polite" className="space-y-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-baseline justify-between">
                <h2 className={`text-xl ${TEXTO_RESULTADO[respuesta.evaluacion.resultado].clase}`}>
                  {TEXTO_RESULTADO[respuesta.evaluacion.resultado].titulo}
                </h2>
                <span className="text-sm text-muted-foreground">Elegiste {ETIQUETA_ACCION[respuesta.accion]}</span>
              </div>
              {respuesta.evaluacion.resultado !== "error" && progreso && hitoDeRacha(progreso.rachaActual) && (
                <p className="rounded-lg bg-primary/15 px-3 py-2 text-center text-sm font-semibold text-primary">
                  🔥 {hitoDeRacha(progreso.rachaActual)}
                </p>
              )}

              <div>
                <div className="flex h-3 overflow-hidden rounded-full" aria-hidden>
                  {acciones.map((a) => {
                    const f = respuesta.evaluacion.frecuencias[a] ?? 0;
                    return f > 0 ? <div key={a} style={{ width: `${f}%`, background: COLOR_ACCION[a] }} /> : null;
                  })}
                </div>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {acciones
                    .filter((a) => (respuesta.evaluacion.frecuencias[a] ?? 0) > 0)
                    .map((a) => (
                      <li key={a} className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLOR_ACCION[a] }} />
                        <span className={respuesta.evaluacion.mejores.includes(a) ? "font-bold" : ""}>
                          {ETIQUETA_ACCION[a]} {respuesta.evaluacion.frecuencias[a]}%
                        </span>
                      </li>
                    ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setVerRango((v) => !v)}
                aria-expanded={verRango}
                className="text-sm text-primary underline-offset-2 hover:underline"
              >
                {verRango ? "Ocultar rango" : "Ver el rango completo"}
              </button>
              {verRango && <GrillaRango spot={reparto.spot} resaltar={reparto.mano} />}

              {salaCta && (
                <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                  <p className="text-sm">
                    <strong>Llevás {manosJugadas} manos</strong>
                    {precision !== null && <> con {precision}% de aciertos</>}. Llevalo a la mesa: jugá cash con rakeback
                    exclusivo de ATR.
                  </p>
                  <TarjetaSala sala={salaCta} ubicacion="sesion" nivel={rangos.nivel} compacta />
                </div>
              )}
              {bloqueado ? (
                <PedirCuenta manos={manosJugadas} volverA={urlVolver} />
              ) : (
                <>
                  <button
                    type="button"
                    onClick={siguiente}
                    autoFocus
                    className="min-h-14 w-full rounded-xl bg-primary text-base font-bold text-primary-foreground active:scale-[0.98]"
                  >
                    Siguiente mano →
                  </button>
                  {sesionLista && !conCuenta && restantes > 0 && restantes <= 5 && (
                    <p className="text-center text-xs text-muted-foreground">
                      Te quedan {restantes} {restantes === 1 ? "mano" : "manos"} sin cuenta.{" "}
                      <Link href={`/registro?callbackUrl=${encodeURIComponent(urlVolver)}`} className="text-primary">
                        Creá tu cuenta gratis
                      </Link>{" "}
                      para no perder tu progreso.
                    </p>
                  )}
                </>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
