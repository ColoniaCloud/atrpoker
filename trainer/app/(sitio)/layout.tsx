import { PieResponsable } from "@trainer/components/PieResponsable";
import { BarraSuperior } from "@trainer/components/cuenta/BarraSuperior";

/** Marco de las páginas comunes. La sala (/entrenar) no lo usa: ocupa toda la pantalla. */
export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BarraSuperior />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-8 lg:py-10">{children}</main>
      <PieResponsable />
    </>
  );
}
