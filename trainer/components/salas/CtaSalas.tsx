import type { SalaCTA } from "@trainer/lib/salas";
import type { UbicacionCTA } from "@trainer/lib/utm";
import { TarjetaSala } from "./TarjetaSala";

type Props = { salas: SalaCTA[]; ubicacion: UbicacionCTA; titulo: string; texto?: string; max?: number };

export function CtaSalas({ salas, ubicacion, titulo, texto, max = 3 }: Props) {
  if (salas.length === 0) return null;
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4" aria-labelledby={`cta-${ubicacion}`}>
      <div className="space-y-1">
        <h2 id={`cta-${ubicacion}`} className="text-base">
          {titulo}
        </h2>
        {texto && <p className="text-sm text-muted-foreground">{texto}</p>}
      </div>
      <div className="space-y-2">
        {salas.slice(0, max).map((s) => (
          <TarjetaSala key={s.slug} sala={s} ubicacion={ubicacion} />
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">Enlaces de afiliado de ATR Poker · +18 · Jugá con responsabilidad.</p>
    </section>
  );
}
