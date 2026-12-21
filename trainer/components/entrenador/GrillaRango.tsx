import { TODAS_LAS_MANOS } from "@trainer/lib/rangos/manos";
import type { Accion, Mano, Spot } from "@trainer/lib/rangos/tipos";
import { frecuenciasDe } from "@trainer/lib/entrenador/repartir";
import { COLOR_ACCION, ETIQUETA_ACCION } from "@trainer/lib/entrenador/estilos-accion";

/** Fondo de la celda: franjas proporcionales a la frecuencia de cada acción. */
const fondo = (spot: Spot, mano: Mano): string => {
  const f = frecuenciasDe(spot, mano);
  const orden: Accion[] = [...spot.acciones, "fold"];
  let acum = 0;
  const tramos = orden
    .filter((a) => (f[a] ?? 0) > 0)
    .map((a) => {
      const desde = acum;
      acum += f[a] ?? 0;
      return `${COLOR_ACCION[a]} ${desde}% ${acum}%`;
    });
  return `linear-gradient(to right, ${tramos.join(", ")})`;
};

export function GrillaRango({ spot, resaltar }: { spot: Spot; resaltar?: Mano }) {
  return (
    <figure className="space-y-2">
      <div className="grid gap-px overflow-hidden rounded-md bg-background" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}>
        {TODAS_LAS_MANOS.map((m) => (
          <div
            key={m}
            className={`flex aspect-square items-center justify-center text-[8px] font-semibold leading-none text-white/90 sm:text-[10px] ${
              m === resaltar ? "relative z-10 outline outline-2 outline-yellow-300" : ""
            }`}
            style={{ background: fondo(spot, m) }}
          >
            {m}
          </div>
        ))}
      </div>
      <figcaption className="flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
        {[...spot.acciones, "fold" as const].map((a) => (
          <span key={a} className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLOR_ACCION[a] }} />
            {ETIQUETA_ACCION[a]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
