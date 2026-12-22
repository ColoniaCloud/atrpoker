import Link from "next/link";
import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES } from "@trainer/lib/niveles";
import { obtenerSalasCTA } from "@trainer/lib/salas";
import { CtaSalas } from "@trainer/components/salas/CtaSalas";

export const revalidate = 3600;

export default async function InicioPage() {
  const salas = await obtenerSalasCTA();
  const niveles = IDS_NIVELES.map((id) => ({ id, ...NIVELES[id], rangos: cargarRangos(id) }));

  return (
    <div className="space-y-6">
      <header className="space-y-2 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">ATR Poker · Cash 6-max · 100bb</p>
        <h1 className="text-2xl">Trainer Preflop de Cash</h1>
        <p className="text-sm text-muted-foreground">
          Te damos una mano y una posición; vos decidís. Corrección al instante, gratis y desde el celular.
        </p>
      </header>

      <nav aria-label="Elegí tu nivel">
        <h2 className="mb-3 text-center text-sm font-semibold text-muted-foreground">¿En qué nivel jugás?</h2>
        <ul className="space-y-3">
          {niveles.map((n) => (
            <li key={n.id}>
              <Link
                href={`/entrenar/${n.id}`}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>
                  <span className="block font-display text-lg font-bold">{n.nombre}</span>
                  <span className="text-sm text-muted-foreground">
                    {n.stakes} · {n.rangos.spots.length} situaciones
                    {n.rangos.estado === "provisorio" && " · rangos provisorios"}
                    {n.rangos.estado === "a confirmar" && " · tablas ATR, a confirmar"}
                  </span>
                </span>
                <span aria-hidden className="text-2xl text-primary">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        href="/estadisticas"
        className="block text-center text-sm text-primary underline-offset-2 hover:underline"
      >
        Ver mis estadísticas y repasar errores
      </Link>

      <CtaSalas
        salas={salas}
        ubicacion="inicio"
        titulo="Llevá lo que entrenás a las mesas"
        texto="Jugá cash en salas con rakeback exclusivo de ATR."
      />
    </div>
  );
}
