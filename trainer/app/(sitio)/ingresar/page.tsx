import type { Metadata } from "next";
import { FormIngresar } from "@trainer/components/cuenta/FormIngresar";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage() {
  return (
    <div className="mx-auto max-w-md">
      <FormIngresar />
    </div>
  );
}
