"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { callbackSeguro } from "@trainer/lib/callback";
import { claseBoton, claseInput } from "./estilos";
import { registrarEvento } from "@trainer/lib/analitica";

export function FormRegistro() {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const username = String(d.get("username") ?? "").trim();
    const email = String(d.get("email") ?? "").trim();
    const password = String(d.get("password") ?? "");
    const mayorDeEdad = d.get("mayorDeEdad") === "on";

    if (!mayorDeEdad) return setError("Tenés que confirmar que sos mayor de 18 años.");
    if (username.length < 3) return setError("El usuario tiene que tener al menos 3 caracteres.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Revisá el email.");
    if (password.length < 8) return setError("La contraseña tiene que tener al menos 8 caracteres.");

    setEnviando(true);
    setError(null);
    const res = await fetch("/api/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, mayorDeEdad }),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setError(j.error ?? "No se pudo crear la cuenta.");
      setEnviando(false);
      return;
    }
    registrarEvento({ nombre: "sign_up", method: "cuenta_atr" });
    const r = await signIn("credentials", { username, password, redirect: false });
    const destino = callbackSeguro(new URLSearchParams(window.location.search).get("callbackUrl"));
    window.location.assign(r?.error ? `/ingresar?callbackUrl=${encodeURIComponent(destino)}` : destino);
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1 text-center">
        <h1 className="text-xl">Creá tu cuenta gratis</h1>
        <p className="text-sm text-muted-foreground">
          Entrená sin límite, guardá tus estadísticas y repasá tus errores desde cualquier dispositivo. Te sirve también
          para atrpoker.com.
        </p>
      </header>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/30 px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <div className="space-y-1.5">
          <label htmlFor="username" className="text-sm font-medium">
            Usuario
          </label>
          <input id="username" name="username" autoComplete="username" minLength={3} required className={claseInput} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required className={claseInput} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Contraseña <span className="text-muted-foreground">(mínimo 8 caracteres)</span>
          </label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={claseInput} />
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="mayorDeEdad" required className="mt-0.5 h-5 w-5 accent-[hsl(var(--primary))]" />
          <span>Confirmo que soy mayor de 18 años.</span>
        </label>
        <button type="submit" disabled={enviando} className={claseBoton}>
          {enviando ? "Creando cuenta…" : "Crear cuenta y seguir entrenando"}
        </button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tenés cuenta?{" "}
        <Link href="/ingresar" className="font-semibold text-primary">
          Ingresá
        </Link>
      </p>
    </div>
  );
}
