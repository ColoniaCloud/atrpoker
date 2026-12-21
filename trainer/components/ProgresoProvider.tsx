"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  borrarProgreso,
  fusionarProgreso,
  guardarProgreso,
  leerProgreso,
  progresoVacio,
  registrarMano,
  sanitizarProgreso,
  type Progreso,
  type RegistroMano,
} from "@trainer/lib/entrenador/progreso";

/**
 * - local: sin cuenta, solo en este dispositivo.
 * - sincronizando / sincronizado: con cuenta ATR.
 * - sin-servidor: con cuenta, pero WordPress todavía no tiene el endpoint
 *   (el progreso se sigue guardando en el dispositivo).
 */
export type EstadoSync = "local" | "sincronizando" | "sincronizado" | "sin-servidor" | "error";

type Valor = {
  progreso: Progreso | null;
  conCuenta: boolean;
  /** false mientras NextAuth todavía no sabe si hay sesión. */
  sesionLista: boolean;
  estadoSync: EstadoSync;
  registrar: (r: RegistroMano) => void;
  borrar: () => void;
  /** Al cerrar sesión: se borra el progreso de la cuenta de este dispositivo. */
  olvidarCuenta: () => void;
};

const Contexto = createContext<Valor | null>(null);

export const useProgreso = (): Valor => {
  const v = useContext(Contexto);
  if (!v) throw new Error("useProgreso debe usarse dentro de <ProgresoProvider>");
  return v;
};

const subir = (progreso: Progreso) =>
  fetch("/api/progreso", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ progreso }),
    keepalive: true,
  }).then((r) => r.ok);

export function ProgresoProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const cuentaId = status === "authenticated" ? session?.user?.id : undefined;
  const [progreso, setProgreso] = useState<Progreso | null>(null);
  const [estadoSync, setEstadoSync] = useState<EstadoSync>("local");
  const servidorOk = useRef(false);
  const pendiente = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setProgreso(leerProgreso()), []);

  // Al iniciar sesión: traer el progreso de la cuenta y unirlo con el local.
  useEffect(() => {
    if (!cuentaId) {
      servidorOk.current = false;
      setEstadoSync("local");
      return;
    }
    let cancelado = false;
    setEstadoSync("sincronizando");
    (async () => {
      try {
        const res = await fetch("/api/progreso", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { progreso: unknown; disponible: boolean };
        if (cancelado) return;
        const local = leerProgreso();
        // Si el progreso local es de otra cuenta, no se mezcla.
        const base = local.cuentaId && local.cuentaId !== cuentaId ? progresoVacio() : local;
        if (!data.disponible) {
          const p = { ...base, cuentaId };
          guardarProgreso(p);
          setProgreso(p);
          setEstadoSync("sin-servidor");
          return;
        }
        const servidor = sanitizarProgreso(data.progreso) ?? progresoVacio();
        const unido = { ...fusionarProgreso(base, servidor), cuentaId };
        guardarProgreso(unido);
        setProgreso(unido);
        servidorOk.current = await subir(unido);
        if (!cancelado) setEstadoSync(servidorOk.current ? "sincronizado" : "error");
      } catch {
        if (!cancelado) setEstadoSync("error");
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [cuentaId]);

  const registrar = useCallback(
    (r: RegistroMano) => {
      setProgreso((prev) => {
        const nuevo = registrarMano(prev ?? leerProgreso(), r);
        if (cuentaId) nuevo.cuentaId = cuentaId;
        guardarProgreso(nuevo);
        if (cuentaId && servidorOk.current) {
          // Se sube como mucho una vez cada 2 s mientras el jugador sigue jugando.
          if (pendiente.current) clearTimeout(pendiente.current);
          pendiente.current = setTimeout(() => {
            subir(leerProgreso())
              .then((ok) => setEstadoSync(ok ? "sincronizado" : "error"))
              .catch(() => setEstadoSync("error"));
          }, 2000);
        }
        return nuevo;
      });
    },
    [cuentaId],
  );

  // Si el jugador cierra la pestaña con cambios sin subir, se intentan subir igual.
  useEffect(() => {
    const alSalir = () => {
      if (pendiente.current && cuentaId && servidorOk.current) {
        clearTimeout(pendiente.current);
        pendiente.current = null;
        void subir(leerProgreso());
      }
    };
    window.addEventListener("pagehide", alSalir);
    return () => window.removeEventListener("pagehide", alSalir);
  }, [cuentaId]);

  const borrar = useCallback(() => {
    const vacio = { ...borrarProgreso(), ...(cuentaId ? { cuentaId } : {}) };
    guardarProgreso(vacio);
    setProgreso(vacio);
    if (cuentaId && servidorOk.current) void subir(vacio);
  }, [cuentaId]);

  const olvidarCuenta = useCallback(() => setProgreso(borrarProgreso()), []);

  return (
    <Contexto.Provider value={{ progreso, conCuenta: Boolean(cuentaId), sesionLista: status !== "loading", estadoSync, registrar, borrar, olvidarCuenta }}>
      {children}
    </Contexto.Provider>
  );
}
