import type { Metadata } from "next";
import { FormRegistro } from "@trainer/components/cuenta/FormRegistro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegistroPage() {
  return (
    <div className="mx-auto max-w-md">
      <FormRegistro />
    </div>
  );
}
