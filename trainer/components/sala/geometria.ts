// Dónde va cada cosa sobre la mesa. Coordenadas relativas al centro de la mesa,
// en fracciones de su ancho y alto. El asiento 0 es el héroe (abajo al centro) y
// el resto sigue el sentido de las agujas del reloj.
export type Punto = { x: number; y: number };

type Plano = { asientos: [number, number][]; apuestas: [number, number][]; boton: [number, number][]; bote: [number, number] };

const VERTICAL: Plano = {
  asientos: [[0, 0.47], [-0.5, 0.2], [-0.5, -0.2], [0, -0.4], [0.5, -0.2], [0.5, 0.2]],
  apuestas: [[0, 0.135], [-0.25, 0.12], [-0.25, -0.15], [0.02, -0.235], [0.25, -0.15], [0.25, 0.12]],
  boton: [[-0.27, 0.27], [-0.3, 0.25], [-0.3, -0.26], [-0.2, -0.3], [0.3, -0.26], [0.3, 0.25]],
  bote: [0, -0.115],
};
const HORIZONTAL: Plano = {
  asientos: [[0, 0.455], [-0.46, 0.22], [-0.37, -0.32], [0, -0.4], [0.37, -0.32], [0.46, 0.22]],
  apuestas: [[0, 0.105], [-0.28, 0.12], [-0.23, -0.13], [0.0, -0.2], [0.23, -0.13], [0.28, 0.12]],
  boton: [[-0.14, 0.28], [-0.33, 0.27], [-0.27, -0.24], [-0.09, -0.27], [0.27, -0.24], [0.33, 0.27]],
  bote: [0, -0.105],
};

export const geometria = (w: number, h: number) => {
  const vertical = h > w * 0.92;
  const plano = vertical ? VERTICAL : HORIZONTAL;
  const alto = h * (vertical ? 0.86 : 0.83);
  const ancho = vertical ? Math.min(w * 0.79, alto * 0.95) : Math.min(w * 0.88, alto * 2.05);
  const cx = w / 2;
  const cy = h * (vertical ? 0.505 : 0.5);
  const aPx = ([x, y]: [number, number]): Punto => ({ x: cx + x * ancho, y: cy + y * alto });
  return {
    vertical,
    /** Unidad de diseño: 1% del lado menor. Todo en la mesa escala con ella. */
    u: Math.min(w, h * (vertical ? 0.98 : 1.05)) / 100,
    mesa: { left: cx - ancho / 2, top: cy - alto / 2, width: ancho, height: alto },
    cartaHeroe: vertical ? 13.4 : 12.4,
    centro: { x: cx, y: cy },
    asientos: plano.asientos.map(aPx),
    apuestas: plano.apuestas.map(aPx),
    boton: plano.boton.map(aPx),
    bote: aPx(plano.bote),
  };
};
