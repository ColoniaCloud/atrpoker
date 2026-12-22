import Link from "next/link";
import { Logo } from "@trainer/components/marca/Logo";
import type { TipoSpot } from "@trainer/lib/rangos/tipos";

type Props = {
  nombreNivel: string;
  manos: number;
  precision: number | null;
  racha: number;
  filtros: { tipo: TipoSpot; etiqueta: string }[];
  activos: TipoSpot[];
  onTodas: () => void;
  onFiltro: (t: TipoSpot) => void;
  pendientes: number;
  repaso: boolean;
  onRepaso: (activo: boolean) => void;
  rapido: boolean;
  onRapido: () => void;
  herramientas: boolean;
  sonando: boolean;
  onHerramientas: () => void;
};

const claseTab = (activo: boolean) =>
  `h-9 shrink-0 border-b-2 px-2.5 text-[15px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
    activo ? "border-marca text-white" : "border-transparent text-white/60 hover:text-white"
  }`;

/** Barra de la sala: volver, filtros de situaciones, modo rápido y marcador. */
export function BarraSala(p: Props) {
  return (
    <header className="z-30 flex shrink-0 flex-wrap items-center gap-x-4 px-3 pt-1 lg:px-6 lg:pt-3">
      <Link href="/" className="flex h-11 items-center gap-2 text-white/75 hover:text-white">
        <svg aria-hidden viewBox="0 0 12 20" className="h-4 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2 2 10l8 8" />
        </svg>
        <span className="sr-only">Volver al inicio.</span>
        <Logo className="hidden text-2xl lg:inline-flex" />
        <span className="font-bold leading-none">{p.nombreNivel}</span>
      </Link>

      <div className="order-last flex w-full items-center justify-center overflow-x-auto [scrollbar-width:none] md:order-none md:w-auto md:flex-1">
        {p.repaso ? (
          <p className="flex h-9 items-center gap-3 text-[15px]">
            <span>
              <strong>Repaso de errores</strong>, quedan {p.pendientes}
            </span>
            <button type="button" onClick={() => p.onRepaso(false)} className="font-bold text-[#f2c14e] underline-offset-4 hover:underline">
              Salir
            </button>
          </p>
        ) : (
          <div role="group" aria-label="Filtrar situaciones" className="flex">
            <button type="button" onClick={p.onTodas} aria-pressed={p.activos.length === 0} className={claseTab(p.activos.length === 0)}>
              Todas
            </button>
            {p.filtros.map((f) => (
              <button key={f.tipo} type="button" onClick={() => p.onFiltro(f.tipo)} aria-pressed={p.activos.includes(f.tipo)} className={claseTab(p.activos.includes(f.tipo))}>
                {f.etiqueta}
              </button>
            ))}
            {p.pendientes > 0 && (
              <button type="button" onClick={() => p.onRepaso(true)} className={`${claseTab(false)} !text-[#f2c14e]`}>
                Errores ({p.pendientes})
              </button>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1 md:ml-0">
        <button
          type="button"
          onClick={p.onRapido}
          aria-pressed={p.rapido}
          title="Modo rápido: sin animaciones"
          className={`flex h-11 w-9 items-center justify-center ${p.rapido ? "text-[#f2c14e]" : "text-white/45 hover:text-white"}`}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M13.5 2 4 14h6.5l-1 8L20 9.5h-7z" />
          </svg>
          <span className="sr-only">Modo rápido</span>
        </button>
        <Link href="/estadisticas" aria-label="Ver tus estadísticas" className="flex h-11 items-center">
          <dl className="flex gap-3 text-center leading-none tabular-nums">
            {[
              ["Manos", p.manos],
              ["Aciertos", p.precision === null ? "–" : `${p.precision}%`],
              ["Racha", p.racha],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse gap-1">
                <dt className="text-[11px] font-medium text-white/60">{k}</dt>
                <dd className="text-lg font-bold leading-none">{v}</dd>
              </div>
            ))}
          </dl>
        </Link>
        <button
          type="button"
          onClick={p.onHerramientas}
          aria-expanded={p.herramientas}
          title="Herramientas"
          className={`relative -mr-1.5 flex h-11 w-11 items-center justify-center lg:ml-2 ${p.herramientas ? "text-white" : "text-white/75 hover:text-white"}`}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          {p.sonando && <span aria-hidden className="absolute right-1.5 top-2 h-2 w-2 rounded-full bg-[#2fd673]" />}
          <span className="sr-only">Herramientas: sugerencias, música y mis datos</span>
        </button>
      </div>
    </header>
  );
}
