// Niveles de stakes disponibles en el trainer. Cada uno tiene su archivo
// de rangos en la carpeta /rangos.
export const NIVELES = {
  microlimites: {
    nombre: "Microlímites",
    stakes: "NL2 – NL10",
    archivo: "microlimites.txt",
  },
  "mid-stakes": {
    nombre: "Mid-Stakes",
    stakes: "NL25 – NL200",
    archivo: "mid-stakes.txt",
  },
} as const;

export type NivelId = keyof typeof NIVELES;

export const IDS_NIVELES = Object.keys(NIVELES) as NivelId[];
