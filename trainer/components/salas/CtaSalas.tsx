import type { SalaCTA } from "@trainer/lib/salas";
import type { UbicacionCTA } from "@trainer/lib/utm";
import { TarjetaSala } from "./TarjetaSala";

type Props = { salas: SalaCTA[]; ubicacion: UbicacionCTA; titulo: string; texto?: string; max?: number };

export function CtaSalas({ salas, ubicacion, titulo, texto, max = 3 }: Props) {
  if (salas.length === 0) return null;
  return (
    <section className="space-y-3 border-t border-border pt-6" aria-labelledby={`cta-${ubicacion}`}>
      <div className="space-y-1">
        <h2 id={`cta-${ubicacion}`} className="text-xl">
          {titulo}
        </h2>
        {texto && <p className="text-sm text-muted-foreground">{texto}</p>}
      </div>
      <div className="grid gap-x-8 divide-y divide-border sm:grid-cols-3 sm:divide-y-0">
        {salas.slice(0, max).map((s) => (
          <TarjetaSala key={s.slug} sala={s} ubicacion={ubicacion} />
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">Enlaces de afiliado de ATR Poker · +18 · Jugá con responsabilidad.</p>
    </section>
  );
}
