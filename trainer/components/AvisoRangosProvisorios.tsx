// Aviso obligatorio mientras los rangos del nivel no estén validados por un coach.
export function AvisoRangosProvisorios({ fuente }: { fuente: string }) {
  return (
    <div role="note" className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">
      <p className="font-semibold">Rangos provisorios – no calibrados</p>
      <p className="mt-0.5 text-xs text-warning/80">
        No son rangos GTO ni recomendaciones de un coach. Fuente: {fuente}
      </p>
    </div>
  );
}
