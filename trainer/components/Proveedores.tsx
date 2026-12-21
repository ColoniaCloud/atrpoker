"use client";

import { SessionProvider } from "next-auth/react";
import { ProgresoProvider } from "./ProgresoProvider";

export function Proveedores({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ProgresoProvider>{children}</ProgresoProvider>
    </SessionProvider>
  );
}
