import type { Video } from "@trainer/lib/videos-situacion";
import { urlClase } from "@trainer/lib/utm";
import { registrarEvento } from "@trainer/lib/analitica";

type Props = { videos: Video[]; situacion: string; nivel: string };

/** Clases de la escuela para la situación actual. Se abren en atrpoker.com. */
export function ListaVideos({ videos, situacion, nivel }: Props) {
  return (
    <ul className="lista-videos">
      {videos.map((v) => (
        <li key={v.slug} className="min-h-0">
          <a
            href={urlClase(v.slug, situacion)}
            target="_blank"
            rel="noopener"
            onClick={() => registrarEvento({ nombre: "trainer_video", clase: v.slug, situacion, nivel })}
            className="video"
          >
            <span className="video-miniatura">
              {v.miniatura && (
                // eslint-disable-next-line @next/next/no-img-element -- miniatura remota de WordPress, 300 px
                <img src={v.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
              <span aria-hidden className="video-play">
                <svg viewBox="0 0 10 12" className="ml-0.5 h-2.5 w-2" fill="currentColor">
                  <path d="M0 0v12l10-6z" />
                </svg>
              </span>
              {v.duracion && <span className="video-duracion">{v.duracion}</span>}
            </span>
            <span className="line-clamp-2 text-sm font-bold leading-tight">{v.titulo}</span>
            {v.coach && <span className="text-xs leading-none text-white/60">{v.coach}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
