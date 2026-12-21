"use client";

import { useEffect, useState } from "react";

const CLAVE = "atr-trainer:cookies";

/** Aviso de cookies de analítica. Solo aparece si GA está configurado. */
export function AvisoCookies() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return;
    try {
      setVisible(!localStorage.getItem(CLAVE));
    } catch {
      setVisible(false);
    }
  }, []);

  const responder = (acepta: boolean) => {
    try {
      localStorage.setItem(CLAVE, acepta ? "si" : "no");
    } catch {
      // sin almacenamiento: se vuelve a preguntar la próxima vez
    }
    window.gtag?.("consent", "update", { analytics_storage: acepta ? "granted" : "denied" });
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <div role="dialog" aria-label="Cookies" className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card p-4 shadow-2xl">
      <div className="mx-auto flex max-w-md flex-col gap-3 text-sm">
        <p className="text-muted-foreground">
          Usamos cookies de analítica para entender cómo se usa el trainer y mejorarlo. No usamos cookies publicitarias.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => responder(false)} className="min-h-11 rounded-lg border border-border">
            Rechazar
          </button>
          <button type="button" onClick={() => responder(true)} className="min-h-11 rounded-lg bg-primary font-semibold text-primary-foreground">
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
