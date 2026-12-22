import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES, type NivelId } from "@trainer/lib/niveles";
import { Entrenador } from "@trainer/components/entrenador/Entrenador";
import { obtenerSalasCTA } from "@trainer/lib/salas";
import { obtenerVideos } from "@trainer/lib/videos";

export const revalidate = 3600;

type Props = { params: Promise<{ nivel: string }> };

const esNivel = (n: string): n is NivelId => (IDS_NIVELES as string[]).includes(n);

export const dynamicParams = false;

export function generateStaticParams() {
  return IDS_NIVELES.map((nivel) => ({ nivel }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nivel } = await params;
  if (!esNivel(nivel)) return {};
  return { title: `${NIVELES[nivel].nombre} (${NIVELES[nivel].stakes})` };
}

export default async function EntrenarPage({ params }: Props) {
  const { nivel } = await params;
  if (!esNivel(nivel)) notFound();
  const n = NIVELES[nivel];
  const [salas, videos] = await Promise.all([obtenerSalasCTA(), obtenerVideos()]);
  return <Entrenador rangos={cargarRangos(nivel)} nombreNivel={n.nombre} salas={salas} videos={videos} />;
}
