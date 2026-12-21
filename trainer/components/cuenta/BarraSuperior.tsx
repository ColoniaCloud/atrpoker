"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useProgreso } from "@trainer/components/ProgresoProvider";

const TEXTO_SYNC = {
  local: "",
  sincronizando: "Sincronizando…",
  sincronizado: "Progreso guardado en tu cuenta",
  "sin-servidor": "Guardado en este dispositivo",
  error: "No se pudo sincronizar",
} as const;

export function BarraSuperior() {
  const { data: session, status } = useSession();
  const { estadoSync, olvidarCuenta } = useProgreso();

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-12 max-w-md items-center justify-between gap-3 px-4 text-sm">
        <Link href="/" className="font-display font-bold">
          ATR <span className="text-primary">Trainer</span>
        </Link>
        {status === "authenticated" ? (
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-muted-foreground" title={TEXTO_SYNC[estadoSync]}>
              {session.user?.name}
              {estadoSync === "sincronizado" && <span aria-label={TEXTO_SYNC.sincronizado}> ✓</span>}
            </span>
            <button
              type="button"
              onClick={() => {
                olvidarCuenta();
                void signOut({ callbackUrl: "/" });
              }}
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              Salir
            </button>
          </div>
        ) : status === "unauthenticated" ? (
          <Link href="/ingresar" className="font-semibold text-primary">
            Ingresar
          </Link>
        ) : null}
      </div>
    </header>
  );
}
