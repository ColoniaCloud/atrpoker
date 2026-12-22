"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

/** Hoja que sube desde abajo en el celular y entra por el costado en PC. Se cierra con Escape o tocando afuera. */
export function Hoja({ titulo, onCerrar, children }: { titulo: string; onCerrar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(onCerrar);
  cerrarRef.current = onCerrar;

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previo?.focus?.();
    };
  }, []);

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-0 z-40 bg-black/45"
        onClick={onCerrar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        className="hoja outline-none"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl leading-tight">{titulo}</h2>
          <button type="button" onClick={onCerrar} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-2xl text-white/70 hover:text-white">
            <span aria-hidden>×</span>
            <span className="sr-only">Cerrar</span>
          </button>
        </div>
        {children}
      </motion.div>
    </>
  );
}
