import { cargarRangos } from "@trainer/lib/rangos/cargar";
import { IDS_NIVELES, NIVELES } from "@trainer/lib/niveles";
import { AvisoRangosProvisorios } from "@trainer/components/AvisoRangosProvisorios";

// Pantalla provisoria del paso 1: confirma que los rangos se cargan bien.
// El trainer jugable llega en el paso 2.
export default function InicioPage() {
  const niveles = IDS_NIVELES.map((id) => ({ id, ...NIVELES[id], rangos: cargarRangos(id) }));

  return (
    <div className="space-y-6">
      <header className="space-y-2 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">ATR Poker · Cash 6-max · 100bb</p>
        <h1 className="text-2xl">Trainer Preflop de Cash</h1>
        <p className="text-sm text-muted-foreground">En construcción. Elegí tu nivel para empezar a practicar.</p>
      </header>

      <ul className="space-y-3">
        {niveles.map((n) => (
          <li key={n.id} className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg">{n.nombre}</h2>
              <span className="text-sm text-muted-foreground">{n.stakes}</span>
            </div>
            <p className="text-sm text-muted-foreground">{n.rangos.spots.length} situaciones cargadas</p>
            {n.rangos.estado === "provisorio" && <AvisoRangosProvisorios fuente={n.rangos.fuente} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
