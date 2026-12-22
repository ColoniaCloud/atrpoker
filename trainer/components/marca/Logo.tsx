/** Logotipo de ATR Poker compuesto en Roboto Condensed Black itálica. El tamaño lo da `className`. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span role="img" aria-label="ATR Poker" className={`logo-atr ${className}`}>
      <span aria-hidden className="text-marca">ATR</span>
      <span aria-hidden className="text-white">POKER</span>
    </span>
  );
}
