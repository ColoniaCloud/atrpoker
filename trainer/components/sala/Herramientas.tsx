"use client";

import { useEffect, useRef } from "react";

export type Herramienta = "sugerencias" | "videos" | "musica" | "datos";

const ICONO: Record<Herramienta, string> = {
  sugerencias: "M9 21h6M10 18h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z",
  videos: "M4 5h16v14H4zM10 9v6l5-3z",
  musica: "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  datos: "M5 20v-7M12 20V4M19 20v-11",
};
const NOMBRE: Record<Herramienta, string> = { sugerencias: "Sugerencias", videos: "Clases", musica: "Música", datos: "Mis datos" };
const ORDEN: Herramienta[] = ["sugerencias", "videos", "musica", "datos"];

type Props = {
  activa: Herramienta;
  onElegir: (h: Herramienta) => void;
  onCerrar: () => void;
  sonando: boolean;
  conVideos: boolean;
  children: React.ReactNode;
};

/**
 * Menú de herramientas a la derecha. En PC queda fijo al lado de la mesa y se
 * puede seguir jugando; en el celular se desliza por encima.
 */
export function Herramientas({ activa, onElegir, onCerrar, sonando, conVideos, children }: Props) {
  const cuerpo = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(onCerrar);
  cerrarRef.current = onCerrar;

  useEffect(() => {
    cuerpo.current?.scrollTo({ top: 0 });
  }, [activa]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div aria-hidden className="herramientas-fondo" onClick={onCerrar} />
      <aside data-herramientas aria-label="Herramientas" className="herramientas">
        <div className="flex shrink-0 items-stretch border-b border-white/10">
          <div role="tablist" aria-label="Herramientas" className="flex flex-1">
            {ORDEN.map((h) => (
              <button
                key={h}
                type="button"
                role="tab"
                id={`tab-${h}`}
                aria-selected={activa === h}
                aria-controls="panel-herramienta"
                onClick={() => onElegir(h)}
                className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 border-b-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  h === "videos" ? (conVideos ? "solo-angosto" : "!hidden") : ""
                } ${activa === h ? "border-marca text-white" : "border-transparent text-white/60 hover:text-white"}`}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONO[h]} />
                </svg>
                {NOMBRE[h]}
                {h === "musica" && sonando && <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-[#2fd673]"><span className="sr-only">Sonando</span></span>}
              </button>
            ))}
          </div>
          <button type="button" onClick={onCerrar} className="flex w-11 shrink-0 items-center justify-center text-2xl text-white/60 hover:text-white">
            <span aria-hidden>×</span>
            <span className="sr-only">Cerrar herramientas</span>
          </button>
        </div>
        <div ref={cuerpo} id="panel-herramienta" role="tabpanel" aria-labelledby={`tab-${activa}`} className="min-h-0 flex-1 overflow-y-auto p-4">
          {children}
        </div>
      </aside>
    </>
  );
}
