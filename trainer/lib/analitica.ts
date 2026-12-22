// Eventos de Google Analytics 4 del trainer. Si GA no está configurado o el
// usuario no aceptó cookies de analítica, Consent Mode evita las cookies y
// los eventos se envían sin identificar (o no se envían si no hay gtag).

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type EventoTrainer =
  | { nombre: "trainer_empezar"; nivel: string }
  | { nombre: "trainer_hito_manos"; nivel: string; manos: number }
  | { nombre: "trainer_limite_sin_cuenta"; nivel: string }
  | { nombre: "trainer_repaso"; nivel: string }
  | { nombre: "trainer_herramienta"; herramienta_abierta: string; nivel: string }
  | { nombre: "trainer_video"; clase: string; situacion: string; nivel: string }
  | { nombre: "sign_up"; method: "cuenta_atr" }
  | { nombre: "login"; method: "cuenta_atr" }
  | { nombre: "trainer_cta_sala"; sala: string; ubicacion: string; nivel?: string };

export const registrarEvento = ({ nombre, ...params }: EventoTrainer): void => {
  try {
    window.gtag?.("event", nombre, { ...params, herramienta: "trainer_preflop" });
  } catch {
    // La analítica nunca debe romper el trainer.
  }
};
