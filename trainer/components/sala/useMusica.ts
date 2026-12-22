"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PISTAS } from "@trainer/lib/musica";

const CLAVE_VOLUMEN = "atr-trainer:volumen";

/**
 * Reproductor de la sala. Vive en la sala y no en el panel, para que la música
 * siga al cerrar las herramientas. Nunca arranca sola ni descarga nada antes del play.
 */
export const useMusica = () => {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [indice, setIndice] = useState(0);
  const [sonando, setSonando] = useState(false);
  const [volumen, setVolumen] = useState(0.5);
  const [avance, setAvance] = useState({ actual: 0, total: 0 });
  const [fallo, setFallo] = useState(false);

  const irA = useCallback((i: number) => {
    const el = audio.current;
    if (!el) return;
    const n = (i + PISTAS.length) % PISTAS.length;
    setIndice(n);
    setAvance({ actual: 0, total: 0 });
    setFallo(false);
    el.src = PISTAS[n].archivo;
    el.play().catch(() => setSonando(false));
  }, []);

  const indiceRef = useRef(indice);
  indiceRef.current = indice;

  useEffect(() => {
    const el = new Audio();
    el.preload = "none";
    audio.current = el;
    let v = 0.5;
    try {
      const guardado = Number(localStorage.getItem(CLAVE_VOLUMEN) ?? "0.5");
      if (guardado >= 0 && guardado <= 1) v = guardado;
    } catch {
      // sin almacenamiento: volumen inicial
    }
    el.volume = v;
    setVolumen(v);
    const oyentes: [string, () => void][] = [
      ["play", () => setSonando(true)],
      ["pause", () => setSonando(false)],
      ["ended", () => irA(indiceRef.current + 1)],
      ["timeupdate", () => setAvance({ actual: el.currentTime, total: el.duration || 0 })],
      ["error", () => { if (el.src) { setSonando(false); setFallo(true); } }],
    ];
    oyentes.forEach(([e, f]) => el.addEventListener(e, f));
    return () => {
      oyentes.forEach(([e, f]) => el.removeEventListener(e, f));
      el.pause();
      el.removeAttribute("src");
      audio.current = null;
    };
  }, [irA]);

  const alternar = () => {
    const el = audio.current;
    if (!el) return;
    if (sonando) el.pause();
    else if (!el.src || fallo) irA(indice);
    else el.play().catch(() => setSonando(false));
  };
  const cambiarVolumen = (v: number) => {
    setVolumen(v);
    if (audio.current) audio.current.volume = v;
    try {
      localStorage.setItem(CLAVE_VOLUMEN, String(v));
    } catch {
      // el volumen dura lo que dura la visita
    }
  };
  return { indice, sonando, volumen, avance, fallo, irA, alternar, cambiarVolumen };
};

export type Musica = ReturnType<typeof useMusica>;
