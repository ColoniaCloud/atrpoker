import type { Metadata } from "next";
import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES } from "@trainer/lib/niveles";
import { Estadisticas } from "@trainer/components/estadisticas/Estadisticas";

export const metadata: Metadata = { title: "Tus estadísticas" };

export default function EstadisticasPage() {
  const niveles = IDS_NIVELES.map((id) => ({ id, nombre: NIVELES[id].nombre, rangos: cargarRangos(id) }));
  return <Estadisticas niveles={niveles} />;
}
