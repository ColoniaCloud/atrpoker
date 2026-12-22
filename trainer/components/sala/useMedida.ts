import { useLayoutEffect, useRef, useState } from "react";

/** Tamaño en píxeles de un elemento, actualizado al redimensionar. */
export const useMedida = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [medida, setMedida] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setMedida({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, medida] as const;
};
