// Aviso legal / juego responsable para Argentina y Latinoamérica.
// Se muestra en todas las pantallas del trainer (en la sala, dentro de "Sobre este trainer").
export function TextoResponsable() {
  return (
    <>
      <strong className="text-foreground">+18.</strong> Herramienta educativa y gratuita de ATR Poker. El trainer no implica
      apuestas ni dinero real. Si jugás en salas de poker, hacelo de forma responsable: poné límites de tiempo y dinero, y
      pedí ayuda si el juego deja de ser un entretenimiento.
    </>
  );
}

export function PieResponsable() {
  return (
    <footer className="border-t border-border px-4 py-5 text-center text-xs leading-relaxed text-muted-foreground">
      <p className="mx-auto max-w-2xl">
        <TextoResponsable />
      </p>
    </footer>
  );
}
