import { Logo } from "@trainer/components/marca/Logo";

/** Mesa vista desde arriba con leve inclinación: baranda, luz perimetral y paño. Llena a su contenedor. */
export function Pano({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={`mesa ${className}`}>
      <div className="mesa-baranda">
        <div className="mesa-luz">
          <div className="mesa-pano">
            <div className="mesa-linea" />
            {children ?? <Logo className="mesa-logo" />}
          </div>
        </div>
      </div>
    </div>
  );
}
