// Aviso obligatorio mientras los rangos del nivel no estén validados por un coach.
// Compacto (una línea) para no empujar la mesa fuera de la pantalla en móvil;
// el detalle se despliega al tocarlo.
export function AvisoRangosProvisorios({ fuente }: { fuente: string }) {
  return (
    <details role="note" className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">
      <summary className="cursor-pointer font-semibold">⚠ Rangos provisorios – no calibrados</summary>
      <p className="mt-1 text-xs text-warning/80">
        No son rangos GTO ni recomendaciones de un coach: son datos de ejemplo para probar el trainer. Fuente: {fuente}
      </p>
    </details>
  );
}
