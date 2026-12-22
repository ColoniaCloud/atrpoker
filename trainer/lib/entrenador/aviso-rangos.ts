import type { EstadoRangos } from "@trainer/lib/rangos/tipos";

const TEXTOS: Record<Exclude<EstadoRangos, "validado">, { titulo: string; detalle: string }> = {
  provisorio: {
    titulo: "Rangos provisorios – no calibrados",
    detalle: "No son rangos GTO ni recomendaciones de un coach: son datos de ejemplo para probar el trainer.",
  },
  "a confirmar": {
    titulo: "Tablas de ATR: detalles en revisión",
    detalle: "Son las tablas preflop vigentes de ATR. Un coach todavía tiene que revisar algunos criterios con que las aplica el trainer.",
  },
};

// Aviso obligatorio mientras los rangos del nivel no estén validados por un coach.
// La sala muestra siempre el título, y el detalle al tocarlo.
export const tituloAviso = (estado: EstadoRangos): string | null => (estado === "validado" ? null : TEXTOS[estado].titulo);
export const detalleAviso = (estado: EstadoRangos): string => (estado === "validado" ? "" : TEXTOS[estado].detalle);
