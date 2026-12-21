"use client";

import type { SalaCTA } from "@trainer/lib/salas";
import { urlSala, type UbicacionCTA } from "@trainer/lib/utm";
import { registrarEvento } from "@trainer/lib/analitica";

type Props = { sala: SalaCTA; ubicacion: UbicacionCTA; nivel?: string; compacta?: boolean };

/** Tarjeta de sala con rakeback ATR. Lleva a la ficha de la sala en atrpoker.com (con UTM). */
export function TarjetaSala({ sala, ubicacion, nivel, compacta = false }: Props) {
  return (
    <a
      href={urlSala(sala.slug, ubicacion, nivel)}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => registrarEvento({ nombre: "trainer_cta_sala", sala: sala.slug, ubicacion, nivel })}
      className="flex items-center gap-3 rounded-xl border border-border bg-secondary/60 p-3 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-background p-1.5">
        {sala.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo remoto de WordPress, tamaño chico
          <img src={sala.logo.url} alt={sala.nombre} width={sala.logo.ancho} height={sala.logo.alto} loading="lazy" className="max-h-full w-auto object-contain" />
        ) : (
          <span className="text-xs font-bold">{sala.nombre}</span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{sala.nombre}</span>
        <span className="block text-sm text-primary">Rakeback ATR: {sala.rakeback}</span>
        {!compacta && sala.bonificacion && !/no disponible/i.test(sala.bonificacion) && (
          <span className="block truncate text-xs text-muted-foreground">Bono: {sala.bonificacion}</span>
        )}
      </span>
      <span aria-hidden className="text-primary">↗</span>
    </a>
  );
}
