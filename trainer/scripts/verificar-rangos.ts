// Verifica los archivos de rangos de /rangos.
// Uso:  npm run verificar-rangos
// Sale con código 1 si algún archivo tiene errores (el build se detiene).

import { readFileSync } from "node:fs";
import path from "node:path";
import { parsearArchivoRangos, nombreAccion, describirSpot } from "../lib/rangos/parser";
import { combos, TOTAL_COMBOS } from "../lib/rangos/manos";
import { NIVELES, IDS_NIVELES } from "../lib/niveles";
import type { Spot } from "../lib/rangos/tipos";

const carpeta = path.join(__dirname, "..", "rangos");

const porcentajes = (spot: Spot): string => {
  const totales: Record<string, number> = {};
  for (const [mano, est] of Object.entries(spot.estrategia)) {
    for (const [acc, peso] of Object.entries(est)) {
      totales[acc] = (totales[acc] ?? 0) + (combos(mano) * (peso ?? 0)) / 100;
    }
  }
  const partes = spot.acciones.map((a) => `${nombreAccion(a)} ${((100 * (totales[a] ?? 0)) / TOTAL_COMBOS).toFixed(1)}%`);
  const jugado = Object.values(totales).reduce((s, v) => s + v, 0);
  partes.push(`Fold ${(100 - (100 * jugado) / TOTAL_COMBOS).toFixed(1)}%`);
  return partes.join(" · ");
};

let hayErrores = false;

for (const id of IDS_NIVELES) {
  const { archivo: nombre } = NIVELES[id];
  console.log(`\n━━ ${nombre} ━━`);
  let contenido: string;
  try {
    contenido = readFileSync(path.join(carpeta, nombre), "utf8");
  } catch {
    console.log(`  ✗ No se encontró el archivo rangos/${nombre}`);
    hayErrores = true;
    continue;
  }
  const { archivo, errores, avisos } = parsearArchivoRangos(contenido, id);
  for (const e of errores) console.log(`  ✗ línea ${e.linea}: ${e.mensaje}`);
  for (const a of avisos) console.log(`  ⚠ línea ${a.linea}: ${a.mensaje}`);
  if (!archivo) {
    hayErrores = true;
    console.log(`  → ${errores.length} error(es). Corregilos y volvé a correr la verificación.`);
    continue;
  }
  console.log(`  ${archivo.titulo} · estado: ${archivo.estado.toUpperCase()} · ${archivo.spots.length} spots`);
  if (archivo.estado === "provisorio") console.log("  ⚠ Rangos PROVISORIOS: el trainer mostrará el aviso de 'no calibrados'.");
  if (archivo.estado === "a confirmar") console.log("  ⚠ Rangos A CONFIRMAR: el trainer avisará que hay criterios en revisión por el coach.");
  for (const s of archivo.spots) {
    console.log(`  ✓ [${s.id}] ${describirSpot(s)} → ${porcentajes(s)}`);
  }
}

if (hayErrores) {
  console.log("\n✗ Hay errores en los rangos.\n");
  process.exit(1);
}
console.log("\n✓ Todos los rangos son válidos.\n");
