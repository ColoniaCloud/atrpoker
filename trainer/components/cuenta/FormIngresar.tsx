"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { callbackSeguro } from "@trainer/lib/callback";
import { claseBoton, claseInput } from "./estilos";
import { registrarEvento } from "@trainer/lib/analitica";

const URL_RECUPERAR = "https://atrpoker.com/recuperar-contrasena";

export function FormIngresar() {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const destino = callbackSeguro(new URLSearchParams(window.location.search).get("callbackUrl"));
    setEnviando(true);
    setError(null);
    const r = await signIn("credentials", {
      username: String(datos.get("username") ?? ""),
      password: String(datos.get("password") ?? ""),
      redirect: false,
    });
    if (r?.error) {
      setError("Usuario o contraseña incorrectos.");
      setEnviando(false);
      return;
    }
    registrarEvento({ nombre: "login", method: "cuenta_atr" });
    window.location.assign(destino);
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1 text-center">
        <h1 className="text-xl">Ingresá con tu cuenta ATR</h1>
        <p className="text-sm text-muted-foreground">Es la misma cuenta que usás en atrpoker.com.</p>
      </header>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/30 px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <div className="space-y-1.5">
          <label htmlFor="username" className="text-sm font-medium">
            Usuario o email
          </label>
          <input id="username" name="username" autoComplete="username" required className={claseInput} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Contraseña
          </label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={claseInput} />
        </div>
        <button type="submit" disabled={enviando} className={claseBoton}>
          {enviando ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
      <div className="space-y-2 text-center text-sm">
        <a href={URL_RECUPERAR} className="block text-muted-foreground hover:text-foreground">
          Olvidé mi contraseña
        </a>
        <p className="text-muted-foreground">
          ¿No tenés cuenta?{" "}
          <Link href="/registro" className="font-semibold text-primary">
            Creala gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
