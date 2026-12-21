// Carga de los archivos de rangos desde disco. Solo para el servidor/build.
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parsearArchivoRangos } from "./parser";
import type { ArchivoRangos } from "./tipos";
import { NIVELES, type NivelId } from "../niveles";

const CARPETA_RANGOS = path.join(process.cwd(), "rangos");

const cache = new Map<NivelId, ArchivoRangos>();

/**
 * Lee y valida el archivo de rangos de un nivel. Si el archivo tiene errores,
 * lanza una excepción (el build falla antes de publicar rangos rotos).
 */
export const cargarRangos = (nivel: NivelId): ArchivoRangos => {
  const enCache = cache.get(nivel);
  if (enCache) return enCache;
  const ruta = path.join(CARPETA_RANGOS, NIVELES[nivel].archivo);
  const { archivo, errores } = parsearArchivoRangos(readFileSync(ruta, "utf8"), nivel);
  if (!archivo) {
    const detalle = errores.map((e) => `  línea ${e.linea}: ${e.mensaje}`).join("\n");
    throw new Error(`Rangos inválidos en ${NIVELES[nivel].archivo}:\n${detalle}`);
  }
  cache.set(nivel, archivo);
  return archivo;
};
