import { formatearBB } from "@trainer/lib/entrenador/guion";

const VALORES: [number, string][] = [
  [25, "#1f2937"],
  [5, "#c8141c"],
  [1, "#1d5fd6"],
  [0.5, "#0f8a4b"],
  [0.1, "#d8dde3"],
];

/** Descompone un monto en fichas (de mayor a menor), con un tope para que la pila sea legible. */
const fichasDe = (monto: number): string[] => {
  let resto = Math.round(monto * 10);
  const pila: string[] = [];
  for (const [valor, color] of VALORES) {
    const v = valor * 10;
    while (resto >= v && pila.length < 6) {
      pila.push(color);
      resto -= v;
    }
  }
  return pila;
};

export function Fichas({ monto }: { monto: number }) {
  return (
    <div className="fichas">
      <div aria-hidden className="fichas-pila">
        {fichasDe(monto).map((c, i) => (
          <span key={i} className="ficha" style={{ "--ficha": c, bottom: `calc(var(--u) * ${i * 0.85})` } as React.CSSProperties} />
        ))}
      </div>
      <span className="fichas-monto">{formatearBB(monto)}</span>
    </div>
  );
}
