"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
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
import { hitoDeRacha, pendientesDeRepaso, type Pendiente } from "@trainer/lib/entrenador/estadisticas";
import { COLOR_ACCION, ETIQUETA_ACCION, TECLA_ACCION } from "@trainer/lib/entrenador/estilos-accion";
import { formatearBB, montoDe } from "@trainer/lib/entrenador/guion";
import { detalleAviso, tituloAviso } from "@trainer/lib/entrenador/aviso-rangos";
import { TextoResponsable } from "@trainer/components/PieResponsable";
import { MesaPoker } from "@trainer/components/sala/MesaPoker";
import { BarraSala } from "@trainer/components/sala/BarraSala";
import { Hoja } from "@trainer/components/sala/Hoja";
import { Herramientas, type Herramienta } from "@trainer/components/sala/Herramientas";
import { ListaVideos } from "@trainer/components/sala/ListaVideos";
import { PanelDatos } from "@trainer/components/sala/PanelDatos";
import { PanelMusica } from "@trainer/components/sala/PanelMusica";
import { PanelSugerencias } from "@trainer/components/sala/PanelSugerencias";
import { PublicidadSala } from "@trainer/components/sala/PublicidadSala";
import { useMusica } from "@trainer/components/sala/useMusica";
import { videosDe, type Video } from "@trainer/lib/videos-situacion";
import { GrillaRango } from "./GrillaRango";

/** Cada cuántas manos aparece una sala con rakeback ATR en el feedback. */
const CADA_MANOS_CTA = 15;
const HITOS_MANOS = [10, 50, 100, 250, 500, 1000];
const ORDEN_BOTONES: Accion[] = ["fold", "limp", "call", "raise", "3bet", "4bet", "squeeze"];
const CLAVE_RAPIDO = "atr-trainer:rapido";
const CLAVE_HERRAMIENTA = "atr-trainer:herramienta";
const HERRAMIENTAS: Herramienta[] = ["sugerencias", "musica", "datos"];
/** Desde este ancho entran la columna de clases, la mesa y las herramientas a la vez (igual que en globals.css). */
const PANTALLA_ANCHA = "(min-width: 1100px)";

type Reparto = { id: number; spot: Spot; mano: Mano; cartas: [TCarta, TCarta] };
type Respuesta = { accion: Accion; evaluacion: Evaluacion };

const FILTROS: { tipo: TipoSpot; etiqueta: string }[] = [
  { tipo: "RFI", etiqueta: "RFI" },
  { tipo: "VS_OPEN", etiqueta: "vs Open" },
  { tipo: "VS_3BET", etiqueta: "vs 3-bet" },
  { tipo: "SQUEEZE", etiqueta: "Squeeze" },
];

let ultimoId = 0;

const repartir = (spots: Spot[], todos: Spot[]): Reparto => {
  const spot = elegirSpot(spots);
  const mano = elegirMano(spot, todos);
  return { id: ++ultimoId, spot, mano, cartas: cartasDe(mano) };
};

/** En modo repaso: una mano de la lista de errores, evitando repetir la actual. */
const repartirRepaso = (pendientes: Pendiente[], spots: Spot[], actual: Reparto | null): Reparto | null => {
  const validos = pendientes.filter((p) => spots.some((s) => s.id === p.spotId));
  if (validos.length === 0) return null;
  const candidatos =
    validos.length > 1 ? validos.filter((p) => !(p.spotId === actual?.spot.id && p.mano === actual?.mano)) : validos;
  const p = candidatos[Math.floor(Math.random() * candidatos.length)];
  const spot = spots.find((s) => s.id === p.spotId)!;
  return { id: ++ultimoId, spot, mano: p.mano, cartas: cartasDe(p.mano) };
};

const TEXTO_RESULTADO = {
  correcto: { titulo: "¡Correcto!", clase: "text-[#3ddc84]" },
  mixto: { titulo: "Válida (mano mixta)", clase: "text-[#6cb8ff]" },
  error: { titulo: "Error", clase: "text-[#ff6b73]" },
} as const;

type Props = { rangos: ArchivoRangos; nombreNivel: string; salas: SalaCTA[]; videos: Record<string, Video> };

export function Entrenador({ rangos, nombreNivel, salas, videos }: Props) {
  const [tipos, setTipos] = useState<TipoSpot[]>([]);
  const disponibles = useMemo(() => filtrarSpots(rangos.spots, tipos), [rangos.spots, tipos]);
  // El reparto usa azar: se hace recién en el cliente para evitar diferencias de hidratación.
  const [reparto, setReparto] = useState<Reparto | null>(null);
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const [verRango, setVerRango] = useState(false);
  const [verInfo, setVerInfo] = useState(false);
  // Recién cuando termina el reparto y actuaron los rivales le toca al jugador.
  const [turnoDe, setTurnoDe] = useState(0);
  const [rapido, setRapido] = useState(false);
  const { progreso, registrar, conCuenta, sesionLista } = useProgreso();
  const [repaso, setRepaso] = useState(false);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    try {
      setRapido(localStorage.getItem(CLAVE_RAPIDO) === "si");
    } catch {
      // sin almacenamiento: queda con animaciones
    }
  }, []);
  const alternarRapido = () => {
    setRapido(!rapido);
    try {
      localStorage.setItem(CLAVE_RAPIDO, rapido ? "no" : "si");
    } catch {
      // la preferencia dura lo que dura la visita
    }
  };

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

  const enTurno = reparto !== null && turnoDe === reparto.id;
  const onTurno = useCallback(() => {
    if (!reparto) return;
    setTurnoDe(reparto.id);
    setVista(reparto);
  }, [reparto]);
  // Lo que comentan las clases y sugerencias. Cambia recién al llegar el turno, para no adelantar la mano mientras se reparte.
  const [vista, setVista] = useState<Reparto | null>(null);

  const musica = useMusica();
  const [desde, setDesde] = useState(0);
  const [herramienta, setHerramienta] = useState<Herramienta | null>(null);
  const [ultima, setUltima] = useState<Herramienta>("sugerencias");
  useEffect(() => {
    setDesde(Date.now());
    if (!window.matchMedia(PANTALLA_ANCHA).matches) return;
    let guardada: string | null = null;
    try {
      guardada = localStorage.getItem(CLAVE_HERRAMIENTA);
    } catch {
      // sin almacenamiento: se abre en sugerencias
    }
    if (guardada === "cerrada") return;
    const h = HERRAMIENTAS.find((x) => x === guardada) ?? "sugerencias";
    setHerramienta(h);
    setUltima(h);
  }, []);
  const elegirHerramienta = (h: Herramienta | null) => {
    setHerramienta(h);
    if (h) {
      setUltima(h);
      registrarEvento({ nombre: "trainer_herramienta", herramienta_abierta: h, nivel: rangos.nivel });
    }
    // En el celular tapa la mesa: ahí no se recuerda abierta.
    if (!window.matchMedia(PANTALLA_ANCHA).matches) return;
    try {
      localStorage.setItem(CLAVE_HERRAMIENTA, h ?? "cerrada");
    } catch {
      // la preferencia dura lo que dura la visita
    }
  };
  const clases = useMemo(() => (vista ? videosDe(vista.spot).flatMap((s) => videos[s] ?? []) : []), [vista, videos]);

  const empezo = useRef(false);
  const responder = useCallback(
    (accion: Accion) => {
      if (!reparto || respuesta || !enTurno) return;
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
    [reparto, respuesta, enTurno, rangos.nivel, registrar],
  );

  // Mismo orden que en una sala: fold, luego pagar y por último subir.
  const acciones = reparto ? ORDEN_BOTONES.filter((a) => a === "fold" || reparto.spot.acciones.some((x) => x === a)) : [];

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
      if (bloqueado || verRango || verInfo) return;
      // Espacio y Enter sobre un botón de las herramientas son para ese botón, no para la mesa.
      if ((e.key === " " || e.key === "Enter") && (e.target as Element | null)?.closest?.("[data-herramientas], a")) return;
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
  }, [acciones, respuesta, responder, siguiente, bloqueado, verRango, verInfo]);

  const toggleTipo = (t: TipoSpot) =>
    setTipos((prev) => {
      const nuevo = prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t];
      // Si el filtro deja sin spots (no debería pasar), volvemos a "todos".
      return filtrarSpots(rangos.spots, nuevo).length ? nuevo : [];
    });

  const precision = progreso && progreso.manosTotales > 0 ? Math.round((100 * progreso.aciertosTotales) / progreso.manosTotales) : null;

  const resultado = respuesta ? TEXTO_RESULTADO[respuesta.evaluacion.resultado] : null;
  const racha = respuesta && respuesta.evaluacion.resultado !== "error" && progreso ? hitoDeRacha(progreso.rachaActual) : null;
  const mostrarCuenta = bloqueado && !respuesta;
  const aviso = tituloAviso(rangos.estado);

  return (
    <div className="sala">
      <h1 className="sr-only">Trainer preflop de cash, {nombreNivel}</h1>
      <BarraSala
        nombreNivel={nombreNivel}
        manos={manosJugadas}
        precision={precision}
        racha={progreso?.rachaActual ?? 0}
        filtros={FILTROS.filter((f) => rangos.spots.some((s) => s.tipo === f.tipo))}
        activos={tipos}
        onTodas={() => setTipos([])}
        onFiltro={toggleTipo}
        pendientes={pendientes.length}
        repaso={repaso}
        onRepaso={setRepaso}
        rapido={rapido}
        onRapido={alternarRapido}
        herramientas={herramienta !== null}
        sonando={musica.sonando}
        onHerramientas={() => elegirHerramienta(herramienta ? null : ultima)}
      />

      <div className="sala-columnas">
      {clases.length > 0 && !mostrarCuenta && (
        <aside aria-label="Clases para esta situación" className="columna-videos">
          <h2 className="text-base leading-tight">Clases para esta situación</h2>
          <ListaVideos videos={clases} situacion={vista!.spot.id} nivel={rangos.nivel} />
        </aside>
      )}

      <main className="sala-cuerpo">
        {reparto && !mostrarCuenta ? (
          <div className="relative flex min-h-0 min-w-0 flex-1">
          <MesaPoker
            mano={reparto}
            rapido={rapido}
            elegida={respuesta?.accion ?? null}
            acierto={respuesta ? respuesta.evaluacion.resultado !== "error" : null}
            onTurno={onTurno}
          />
          {!salaCta && !bloqueado && <PublicidadSala salas={salas} nivel={rangos.nivel} />}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="sala-panel">
          {mostrarCuenta ? (
            <div className="my-auto pb-[18dvh]">
              <PedirCuenta manos={manosJugadas} volverA={urlVolver} />
            </div>
          ) : !reparto && repaso && listo ? (
            <div className="my-auto space-y-3 pb-[24dvh] text-center">
              <h2 className="text-2xl">No te quedan errores para repasar</h2>
              <p className="text-white/70">Cada mano que falles va a aparecer acá hasta que la aciertes.</p>
              <button type="button" onClick={() => setRepaso(false)} className="boton-accion w-full" style={tono("#148a45")}>
                Seguir practicando
              </button>
            </div>
          ) : !reparto ? null : !respuesta ? (
            <>
              <p className="mb-2.5 text-center text-[17px] font-medium leading-tight">
                {enTurno ? describirSpot(reparto.spot) : <span className="text-white/50">Repartiendo…</span>}
                {enTurno && (
                  <button type="button" onClick={() => elegirHerramienta("sugerencias")} className="solo-angosto ml-2 font-bold text-[#f2c14e] underline underline-offset-4">
                    Sugerencia
                  </button>
                )}
              </p>
              <div className="grupo-acciones flex gap-2.5">
                {acciones.map((a) => (
                  <button key={a} type="button" disabled={!enTurno} onClick={() => responder(a)} className="boton-accion" style={tono(COLOR_ACCION[a])}>
                    {ETIQUETA_ACCION[a]}
                    {a !== "fold" && <span className="mt-1 text-sm font-medium text-white/85">{formatearBB(montoDe(reparto.spot, a))}</span>}
                    <span className="sr-only"> (tecla {TECLA_ACCION[a].toUpperCase()})</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <section aria-live="polite" className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={`text-2xl leading-none ${resultado!.clase}`}>{resultado!.titulo}</h2>
                <p className="text-right text-[15px] leading-tight text-white/70">
                  {racha ?? (
                    <>
                      {reparto.mano}: elegiste {ETIQUETA_ACCION[respuesta.accion]}
                    </>
                  )}
                </p>
              </div>

              <div className="flex h-6 overflow-hidden rounded text-[13px] font-bold leading-6" aria-label="Qué se hace con esta mano">
                {acciones.map((a) => {
                  const f = respuesta.evaluacion.frecuencias[a] ?? 0;
                  return f > 0 ? (
                    <span key={a} className="truncate px-2" style={{ width: `${f}%`, background: COLOR_ACCION[a] }}>
                      {ETIQUETA_ACCION[a]} {f}%
                    </span>
                  ) : null;
                })}
              </div>

              {salaCta && (
                <div className="border-l-2 border-[#f2c14e] pl-3">
                  <p className="text-sm leading-snug text-white/80">
                    <strong className="text-white">Llevás {manosJugadas} manos</strong>
                    {precision !== null && <> con {precision}% de aciertos</>}. Llevalo a la mesa con rakeback exclusivo de ATR.
                  </p>
                  <TarjetaSala sala={salaCta} ubicacion="sesion" nivel={rangos.nivel} compacta />
                </div>
              )}

              {bloqueado ? (
                <PedirCuenta manos={manosJugadas} volverA={urlVolver} />
              ) : (
                <>
                  <div className="grupo-acciones flex gap-2.5">
                    <button type="button" onClick={() => setVerRango(true)} className="boton-accion !flex-none px-5 !text-lg" style={tono("#3d4c55")}>
                      Ver rango
                    </button>
                    <button type="button" onClick={siguiente} autoFocus className="boton-accion" style={tono("#148a45")}>
                      Siguiente mano
                    </button>
                  </div>
                  {sesionLista && !conCuenta && restantes > 0 && restantes <= 5 && (
                    <p className="text-center text-sm text-white/70">
                      Te quedan {restantes} {restantes === 1 ? "mano" : "manos"} sin cuenta.{" "}
                      <Link href={`/registro?callbackUrl=${encodeURIComponent(urlVolver)}`} className="font-bold text-[#f2c14e]">
                        Creá tu cuenta gratis
                      </Link>
                    </p>
                  )}
                </>
              )}
            </section>
          )}

          <button type="button" onClick={() => setVerInfo(true)} className="mx-auto mt-1.5 min-h-6 text-center text-xs leading-tight text-white/60 underline-offset-2 hover:underline">
            +18. Sin dinero real.{aviso && ` ⚠ ${aviso}`}
          </button>
        </div>
      </main>

      {herramienta && (
        <Herramientas
          activa={herramienta}
          onElegir={elegirHerramienta}
          onCerrar={() => elegirHerramienta(null)}
          sonando={musica.sonando}
          conVideos={clases.length > 0}
        >
          {herramienta === "sugerencias" &&
            (vista && !mostrarCuenta ? (
              <PanelSugerencias
                idMano={vista.id}
                spot={vista.spot}
                mano={vista.mano}
                spots={rangos.spots}
                respondida={respuesta !== null && vista.id === reparto?.id}
                acierto={respuesta !== null && respuesta.evaluacion.resultado !== "error"}
              />
            ) : (
              <p className="text-base font-medium text-white/80">Las sugerencias aparecen con cada mano que te toca jugar.</p>
            ))}
          {herramienta === "videos" && vista && (
            <>
              <h2 className="mb-3 text-lg leading-tight">Clases para esta situación</h2>
              <ListaVideos videos={clases} situacion={vista.spot.id} nivel={rangos.nivel} />
            </>
          )}
          {herramienta === "musica" && <PanelMusica musica={musica} />}
          {herramienta === "datos" && (
            <PanelDatos
              progreso={progreso}
              rangos={rangos}
              nombreNivel={nombreNivel}
              desde={desde}
              pendientes={pendientes.length}
              onRepasar={() => {
                setRepaso(true);
                if (!window.matchMedia(PANTALLA_ANCHA).matches) elegirHerramienta(null);
              }}
            />
          )}
        </Herramientas>
      )}
      </div>

      <AnimatePresence>
        {verRango && reparto && (
          <Hoja key="rango" titulo={describirSpot(reparto.spot)} onCerrar={() => setVerRango(false)}>
            <GrillaRango spot={reparto.spot} resaltar={reparto.mano} />
          </Hoja>
        )}
        {verInfo && (
          <Hoja key="info" titulo="Sobre este trainer" onCerrar={() => setVerInfo(false)}>
            <div className="space-y-4 text-[15px] leading-relaxed text-white/80">
              {aviso && (
                <p>
                  <strong className="text-warning">{aviso}.</strong> {detalleAviso(rangos.estado)} Fuente: {rangos.fuente}
                </p>
              )}
              <p>Los tamaños de apuesta que ves en la mesa son ilustrativos: la corrección usa solo los rangos.</p>
              <p>
                <TextoResponsable />
              </p>
            </div>
          </Hoja>
        )}
      </AnimatePresence>
    </div>
  );
}

const tono = (color: string) => ({ "--tono": color }) as React.CSSProperties;
