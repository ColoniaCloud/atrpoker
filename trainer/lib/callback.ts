/** Solo se permiten rutas internas como destino después del login (evita open redirects). */
export const callbackSeguro = (valor: string | null | undefined): string =>
  valor && valor.startsWith("/") && !valor.startsWith("//") && !valor.includes("\\") ? valor : "/";
