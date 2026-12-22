import type { EstadoRangos } from "@trainer/lib/rangos/tipos";

const TEXTOS: Record<Exclude<EstadoRangos, "validado">, { titulo: string; detalle: string }> = {
  provisorio: {
    titulo: "Rangos provisorios – no calibrados",
    detalle: "No son rangos GTO ni recomendaciones de un coach: son datos de ejemplo para probar el trainer.",
  },
  "a confirmar": {
    titulo: "Tablas de ATR – a confirmar por el coach",
    detalle: "Son rangos de las tablas preflop de ATR. Falta que un coach confirme que siguen vigentes.",
  },
};

// Aviso obligatorio mientras los rangos del nivel no estén validados por un coach.
// Compacto (una línea) para no empujar la mesa fuera de la pantalla en móvil;
// el detalle se despliega al tocarlo.
export function AvisoRangosProvisorios({ estado, fuente }: { estado: EstadoRangos; fuente: string }) {
  if (estado === "validado") return null;
  const { titulo, detalle } = TEXTOS[estado];
  return (
    <details role="note" className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">
      <summary className="cursor-pointer font-semibold">⚠ {titulo}</summary>
      <p className="mt-1 text-xs text-warning/80">
        {detalle} Fuente: {fuente}
      </p>
    </details>
  );
}
