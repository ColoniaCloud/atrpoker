import Link from "next/link";
import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES } from "@trainer/lib/niveles";
import { obtenerSalasCTA } from "@trainer/lib/salas";
import { Logo } from "@trainer/components/marca/Logo";
import { Pano } from "@trainer/components/sala/Pano";
import { CtaSalas } from "@trainer/components/salas/CtaSalas";

export const revalidate = 3600;

export default async function InicioPage() {
  const salas = await obtenerSalasCTA();
  const niveles = IDS_NIVELES.map((id) => ({ id, ...NIVELES[id], rangos: cargarRangos(id) }));

  return (
    <div className="space-y-10">
      <header className="space-y-2 text-center">
        <h1 className="text-4xl lg:text-5xl">Trainer preflop de cash</h1>
        <p className="mx-auto max-w-md text-muted-foreground">
          Te sentás en una mesa 6-max, te reparten una mano y decidís. Corrección al instante y gratis.
        </p>
      </header>

      <nav aria-label="Elegí tu mesa">
        <ul className="mx-auto grid max-w-md gap-8 sm:max-w-none sm:grid-cols-2 sm:gap-10">
          {niveles.map((n) => (
            <li key={n.id}>
              <Link href={`/entrenar/${n.id}`} className="mesa-lobby group">
                <Pano>
                  <span className="relative text-center font-display">
                    <Logo className="mb-2 text-lg lg:text-xl" />
                    <span className="block text-3xl font-bold lg:text-4xl">{n.nombre}</span>
                    <span className="block font-medium text-white/75">
                      {n.stakes}
                      {n.rangos.estado === "provisorio" && " (rangos provisorios)"}
                    </span>
                    <span className="mesa-lobby-boton">Sentarme</span>
                  </span>
                </Pano>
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
