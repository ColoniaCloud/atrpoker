// Música de la sala. Todas las pistas son de HoliznaCC0 y están en dominio público
// (licencia CC0: se pueden usar comercialmente sin pedir permiso ni pagar).
// Para sumar un tema: poner el .mp3 en public/musica y agregarlo acá.
export type Pista = { archivo: string; titulo: string; autor: string; segundos: number };

export const PISTAS: Pista[] = [
  { archivo: "/musica/morning-coffee.mp3", titulo: "Morning Coffee", autor: "HoliznaCC0", segundos: 192 },
  { archivo: "/musica/laundry-on-the-wire.mp3", titulo: "Laundry On The Wire", autor: "HoliznaCC0", segundos: 180 },
  { archivo: "/musica/a-little-shade.mp3", titulo: "A Little Shade", autor: "HoliznaCC0", segundos: 179 },
  { archivo: "/musica/vintage.mp3", titulo: "Vintage", autor: "HoliznaCC0", segundos: 174 },
  { archivo: "/musica/chills.mp3", titulo: "Chills", autor: "HoliznaCC0", segundos: 175 },
  { archivo: "/musica/first-snow.mp3", titulo: "First Snow", autor: "HoliznaCC0", segundos: 174 },
  { archivo: "/musica/glad-to-be-stuck-inside.mp3", titulo: "Glad To Be Stuck Inside", autor: "HoliznaCC0", segundos: 161 },
];

export const CREDITO_MUSICA = {
  texto: "Música lo-fi de HoliznaCC0, en dominio público (CC0).",
  url: "https://opengameart.org/content/lo-fi-and-chill-collection",
};
