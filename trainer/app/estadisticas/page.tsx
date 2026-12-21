import type { Metadata } from "next";
import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES } from "@trainer/lib/niveles";
import { Estadisticas } from "@trainer/components/estadisticas/Estadisticas";
import { obtenerSalasCTA } from "@trainer/lib/salas";

export const revalidate = 3600;

export const metadata: Metadata = { title: "Tus estadísticas" };

export default async function EstadisticasPage() {
  const salas = await obtenerSalasCTA();
  const niveles = IDS_NIVELES.map((id) => ({ id, nombre: NIVELES[id].nombre, rangos: cargarRangos(id) }));
  return <Estadisticas niveles={niveles} salas={salas} />;
}
