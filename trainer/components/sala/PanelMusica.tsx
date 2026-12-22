import { CREDITO_MUSICA, PISTAS } from "@trainer/lib/musica";
import type { Musica } from "./useMusica";

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function PanelMusica({ musica }: { musica: Musica }) {
  const { indice, sonando, volumen, avance, fallo, irA, alternar, cambiarVolumen } = musica;
  const claseBoton = "flex h-12 w-12 items-center justify-center rounded-full text-white/80 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-xl font-bold leading-tight">{PISTAS[indice].titulo}</p>
        <p className="text-sm font-medium text-white/60">{PISTAS[indice].autor}</p>
      </div>

      <div>
        <div aria-hidden className="h-1 overflow-hidden rounded-full bg-white/15">
          <div className="h-full bg-marca" style={{ width: `${avance.total ? (100 * avance.actual) / avance.total : 0}%` }} />
        </div>
        <p className="mt-1 flex justify-between text-xs tabular-nums text-white/60">
          <span>{reloj(avance.actual)}</span>
          <span>{reloj(avance.total || PISTAS[indice].segundos)}</span>
        </p>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button type="button" onClick={() => irA(indice - 1)} className={claseBoton} aria-label="Tema anterior">
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor"><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" /></svg>
        </button>
        <button type="button" onClick={alternar} className="flex h-16 w-16 items-center justify-center rounded-full bg-marca text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label={sonando ? "Pausar" : "Reproducir"}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
            <path d={sonando ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
        <button type="button" onClick={() => irA(indice + 1)} className={claseBoton} aria-label="Tema siguiente">
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor"><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z" /></svg>
        </button>
      </div>
      {fallo && <p className="text-center text-sm text-[#ff6b73]">No se pudo cargar el tema. Probá con otro.</p>}

      <label className="flex items-center gap-3 text-sm font-medium text-white/70">
        Volumen
        <input type="range" min={0} max={1} step={0.05} value={volumen} onChange={(e) => cambiarVolumen(Number(e.target.value))} className="h-8 flex-1 accent-[hsl(var(--marca))]" />
      </label>

      <ol className="-mx-2">
        {PISTAS.map((p, i) => (
          <li key={p.archivo}>
            <button
              type="button"
              onClick={() => (i === indice && sonando ? alternar() : irA(i))}
              aria-current={i === indice}
              className={`flex min-h-11 w-full items-center justify-between gap-3 rounded px-2 text-left font-medium hover:bg-white/5 ${i === indice ? "text-[#f2c14e]" : "text-white/85"}`}
            >
              <span className="truncate">{p.titulo}</span>
              <span className="text-sm tabular-nums text-white/50">{reloj(p.segundos)}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="text-xs leading-snug text-white/50">
        {CREDITO_MUSICA.texto}{" "}
        <a href={CREDITO_MUSICA.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Fuente</a>
      </p>
    </div>
  );
}
