import Link from "next/link";

// Se muestra al llegar al límite de manos sin cuenta.
export function PedirCuenta({ manos, volverA }: { manos: number; volverA: string }) {
  const cb = encodeURIComponent(volverA);
  return (
    <div className="space-y-3 rounded-xl border border-primary/40 bg-primary/10 p-5 text-center" role="dialog" aria-labelledby="pedir-cuenta-titulo">
      <p className="text-3xl" aria-hidden>
        🎉
      </p>
      <h2 id="pedir-cuenta-titulo" className="text-lg">
        ¡Ya jugaste {manos} manos!
      </h2>
      <p className="text-sm text-muted-foreground">
        Creá tu cuenta gratis de ATR para seguir entrenando sin límite y guardar tus estadísticas y tus errores para
        repasar en cualquier dispositivo.
      </p>
      <Link
        href={`/registro?callbackUrl=${cb}`}
        className="flex min-h-12 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground"
      >
        Crear cuenta gratis
      </Link>
      <Link href={`/ingresar?callbackUrl=${cb}`} className="block text-sm text-primary underline-offset-2 hover:underline">
        Ya tengo cuenta de ATR
      </Link>
    </div>
  );
}
