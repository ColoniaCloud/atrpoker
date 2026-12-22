"use client";

import { useEffect, useRef, useState } from "react";

export type Herramienta = "sugerencias" | "videos" | "musica" | "datos";

const ICONO: Record<Herramienta, string> = {
  sugerencias: "M9 21h6M10 18h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z",
  videos: "M4 5h16v14H4zM10 9v6l5-3z",
  musica: "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  datos: "M5 20v-7M12 20V4M19 20v-11",
};
export const TITULO: Record<Herramienta, string> = {
  sugerencias: "Sugerencias para esta mano",
  videos: "Clases para esta situación",
  musica: "Música para jugar",
  datos: "Mis datos",
};
const NOMBRE: Record<Herramienta, string> = { sugerencias: "Sugerencias", videos: "Clases", musica: "Música", datos: "Mis datos" };
const ORDEN: Herramienta[] = ["sugerencias", "videos", "musica", "datos"];

type PropsMenu = {
  activa: Herramienta | null;
  /** Recibe null cuando se toca la herramienta que ya está abierta. */
  onElegir: (h: Herramienta | null) => void;
  sonando: boolean;
  conVideos: boolean;
  /** Cambia cada vez que hay una sugerencia nueva; el botón late una vez por cambio. */
  novedad: string | null;
};

/**
 * Menú siempre visible: barra inferior en el celular y columna derecha en PC.
 * Cada botón abre su herramienta y, si ya está abierta, la cierra.
 */
export function MenuHerramientas({ activa, onElegir, sonando, conVideos, novedad }: PropsMenu) {
  // Lo último que el jugador ya vio: el punto de aviso queda hasta que abre las sugerencias.
  const [vista, setVista] = useState<string | null>(null);
  useEffect(() => {
    if (activa === "sugerencias") setVista(novedad);
  }, [activa, novedad]);
  const sinVer = novedad !== null && activa !== "sugerencias" && novedad !== vista;
  return (
    <nav data-herramientas aria-label="Herramientas" className="menu-herramientas">
      {ORDEN.filter((h) => h !== "videos" || conVideos).map((h) => (
        <button
          key={h}
          type="button"
          onClick={() => onElegir(activa === h ? null : h)}
          aria-expanded={activa === h}
          aria-controls="panel-herramienta"
          className={`menu-boton ${h === "videos" ? "solo-angosto" : ""}`}
        >
          <span className="relative">
            {h === "sugerencias" && novedad && <span key={novedad} aria-hidden className="pulso" />}
            <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONO[h]} />
            </svg>
            {h === "sugerencias" && sinVer && <span aria-hidden className="aviso-nuevo" />}
            {h === "musica" && sonando && <span aria-hidden className="absolute -right-1.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a171e] bg-[#2fd673]" />}
          </span>
          {NOMBRE[h]}
          {h === "musica" && sonando && <span className="sr-only"> (sonando)</span>}
        </button>
      ))}
    </nav>
  );
}

type PropsPanel = { activa: Herramienta; onCerrar: () => void; children: React.ReactNode };

/** Contenido de la herramienta elegida. En PC queda al lado de la mesa; en el celular se desliza por encima. */
export function PanelHerramienta({ activa, onCerrar, children }: PropsPanel) {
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
      <aside data-herramientas id="panel-herramienta" aria-label={TITULO[activa]} className="herramientas">
        <div className="flex shrink-0 items-center justify-between gap-2 pl-4 pr-1 pt-1">
          <h2 className="text-lg leading-tight">{TITULO[activa]}</h2>
          <button type="button" onClick={onCerrar} className="flex h-11 items-center gap-1.5 rounded px-3 text-sm font-bold text-white/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white">
            Cerrar
            <span aria-hidden className="text-xl leading-none">×</span>
          </button>
        </div>
        <div ref={cuerpo} className="min-h-0 flex-1 overflow-y-auto p-4 pt-3">
          {children}
        </div>
      </aside>
    </>
  );
}
