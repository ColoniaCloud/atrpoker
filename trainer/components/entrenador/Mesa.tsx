import { POSICIONES, type Posicion, type Spot } from "@trainer/lib/rangos/tipos";

type Estado = { texto: string; tono: "fold" | "accion" | "pendiente" | "heroe" };

/** Qué hizo (o hará) cada asiento antes de que le toque al héroe. */
const estadoAsiento = (spot: Spot, pos: Posicion): Estado => {
  if (pos === spot.heroe) {
    return { texto: spot.tipo === "VS_3BET" ? "Abriste" : "Vos", tono: "heroe" };
  }
  if (spot.tipo === "VS_3BET") {
    return pos === spot.villano ? { texto: "3-bet", tono: "accion" } : { texto: "Fold", tono: "fold" };
  }
  if (pos === spot.villano) return { texto: "Abre", tono: "accion" };
  if (pos === spot.caller) return { texto: "Paga", tono: "accion" };
  const antes = POSICIONES.indexOf(pos) < POSICIONES.indexOf(spot.heroe);
  if (antes) return { texto: "Fold", tono: "fold" };
  if (pos === "SB") return { texto: "0.5bb", tono: "pendiente" };
  if (pos === "BB") return { texto: "1bb", tono: "pendiente" };
  return { texto: "", tono: "pendiente" };
};

// Coordenadas (% del contenedor) de los 6 asientos; el 0 es el héroe, abajo al centro,
// y el resto sigue el sentido de las agujas del reloj.
const COORDS: [number, number][] = [
  [50, 92],
  [8, 68],
  [8, 26],
  [50, 6],
  [92, 26],
  [92, 68],
];

const TONO: Record<Estado["tono"], string> = {
  heroe: "border-primary bg-primary text-primary-foreground",
  accion: "border-rose-500 bg-rose-500/20 text-rose-100",
  fold: "border-border bg-background/60 text-muted-foreground/60",
  pendiente: "border-border bg-secondary text-foreground",
};

export function Mesa({ spot }: { spot: Spot }) {
  const iHeroe = POSICIONES.indexOf(spot.heroe);
  return (
    <div className="relative mx-auto aspect-[16/11] w-full">
      <div className="absolute inset-[14%] rounded-[999px] border-4 border-emerald-950 bg-emerald-900/70 shadow-inner" />
      {POSICIONES.map((pos, i) => {
        const [x, y] = COORDS[(i - iHeroe + POSICIONES.length) % POSICIONES.length];
        const e = estadoAsiento(spot, pos);
        return (
          <div
            key={pos}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span className={`rounded-md border px-2 py-0.5 text-xs font-bold ${TONO[e.tono]}`}>{pos}</span>
            {e.texto && e.tono !== "heroe" && (
              <span className={`text-[11px] font-semibold ${e.tono === "accion" ? "text-rose-300" : "text-muted-foreground"}`}>
                {e.texto}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
