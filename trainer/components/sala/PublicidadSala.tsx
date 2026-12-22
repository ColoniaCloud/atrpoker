"use client";

import { useEffect, useState } from "react";
import type { SalaCTA } from "@trainer/lib/salas";
import { urlSala } from "@trainer/lib/utm";
import { registrarEvento } from "@trainer/lib/analitica";

/** Salas cuyo logo tiene letras oscuras: necesitan fondo claro para leerse. */
const LOGO_OSCURO = new Set(["ignition"]);
const CADA_MS = 12_000;

const textoRakeback = (r: string) => (/\d/.test(r) ? `Rakeback ${r.charAt(0).toLowerCase()}${r.slice(1)}` : "Rakeback exclusivo");

/** Aviso chico en una esquina de la mesa que va rotando las salas con rakeback ATR. */
export function PublicidadSala({ salas, nivel }: { salas: SalaCTA[]; nivel: string }) {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (pausa || salas.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % salas.length), CADA_MS);
    return () => clearInterval(t);
  }, [pausa, salas.length]);

  const sala = salas[i % salas.length];
  if (!sala) return null;
  return (
    <a
      key={sala.slug}
      href={urlSala(sala.slug, "mesa", nivel)}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => registrarEvento({ nombre: "trainer_cta_sala", sala: sala.slug, ubicacion: "mesa", nivel })}
      onPointerEnter={() => setPausa(true)}
      onPointerLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      className="publicidad"
      aria-label={`Publicidad: ${sala.nombre}, ${textoRakeback(sala.rakeback)}`}
    >
      <span className="flex h-6 items-center">
        {sala.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo remoto de WordPress, tamaño chico
          <img src={sala.logo.url} alt="" className={`h-6 object-contain ${LOGO_OSCURO.has(sala.slug) ? "w-auto rounded-sm bg-white/90 px-1" : "w-24 object-left"}`} />
        ) : (
          <span className="text-sm font-bold leading-none">{sala.nombre}</span>
        )}
      </span>
      <span className="text-xs font-bold leading-none lg:text-[13px]">{textoRakeback(sala.rakeback)}</span>
      <span className="text-[10px] leading-none text-white/55">Publicidad</span>
    </a>
  );
}
