# Trainer Preflop de Cash — ATR Poker

App Next.js **independiente** del sitio principal, publicada en
`entrenamientodecash.atrpoker.com`. Vive en esta carpeta para no compartir archivos
con la app de `atrpoker.com` (la raíz del repo la excluye de su `tsconfig.json`).

> ⚠ Mientras ATR no lo autorice: no enlazar desde atrpoker.com, no agregar al menú,
> footer ni sitemap. La app responde con `noindex` y `robots.txt` bloquea todo
> (se habilita con `TRAINER_INDEXABLE=true`).

## Comandos

```bash
cd trainer
npm install
npm run dev               # http://localhost:3100
npm run verificar-rangos  # valida los archivos de /rangos
npm run build             # verifica rangos + build de producción
```

## Estructura

```
trainer/
├── app/                 # rutas (App Router)
├── components/
├── lib/
│   ├── niveles.ts       # niveles de stakes y su archivo de rangos
│   └── rangos/          # tipos, notación de manos, parser y carga
├── rangos/              # ← DATOS: un .txt por nivel (editable sin programar)
│   └── COMO-CARGAR-RANGOS.md
└── scripts/verificar-rangos.ts
```

## Sala (interfaz de juego)

`/entrenar/[nivel]` ocupa toda la pantalla y no usa el marco de `app/(sitio)`.

- `components/sala/MesaPoker.tsx`: mesa, asientos, cartas, fichas y animaciones (librería `motion`).
- `components/sala/geometria.ts`: dónde va cada elemento, en vertical (celular) y horizontal (PC).
- `lib/entrenador/guion.ts`: qué hace cada rival antes del turno del jugador y los tamaños de
  apuesta. Son ilustrativos: la corrección usa solo los rangos.
- `components/sala/Herramientas.tsx`: menú siempre visible (sugerencias, clases, música y mis datos).
  Los textos y cálculos de las sugerencias están en `lib/entrenador/sugerencias.ts`; los números
  salen de los rangos cargados.
- `lib/videos-situacion.ts`: qué clases de la escuela se recomiendan en cada situación.
- `lib/musica.ts` y `public/musica`: temas del reproductor, todos en dominio público (CC0).
- `components/marca/Logo.tsx`: logo en Roboto Condensed Black itálica (fuente en `app/fonts`).

## Rangos

- **Mid-Stakes**: tablas de ATR v2.2 (marzo de 2023), `estado: a confirmar` hasta que las
  apruebe un coach. Sin squeeze.
- **Microlímites**: tablas publicadas en atrpoker.com/tablas/microlimites, leídas de capturas
  (diciembre de 2026), `estado: a confirmar`. Sin squeeze.

El trainer avisa en pantalla en ambos casos. Para editarlos ver
[`rangos/COMO-CARGAR-RANGOS.md`](rangos/COMO-CARGAR-RANGOS.md).

## Cuenta ATR y progreso

- Login y registro con la misma cuenta de WordPress que atrpoker.com
  (NextAuth con credenciales → JWT de WordPress). Sesión propia del subdominio.
- Sin cuenta se pueden jugar `MANOS_SIN_CUENTA` (20) manos; el progreso queda en
  `localStorage`. Al iniciar sesión se une con el de la cuenta.
- Con cuenta, el progreso se guarda en el usuario de WordPress mediante el snippet
  [`wordpress-snippets/trainer-progreso-endpoint.php`](wordpress-snippets/trainer-progreso-endpoint.php)
  (`/wp-json/atrpoker/v1/trainer-progreso`). Si el snippet no está instalado, el
  trainer funciona igual y guarda solo en el dispositivo.

## CTAs de salas y medición

- Las salas salen del WordPress (`/wp-json/wp/v2/sala`, revalidación 1 h): solo
  las que tienen link de afiliado y rakeback cargados.
- Aparecen en el inicio, en estadísticas y en el feedback cada 15 manos.
- Todos los CTAs van a `atrpoker.com/salas/<slug>` con
  `utm_source=entrenamientodecash&utm_medium=trainer&utm_campaign=<inicio|sesion|estadisticas>&utm_content=<sala>[-<nivel>]`
  y `rel="noopener noreferrer sponsored"`.
- GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) con Consent Mode v2 (denied por defecto) y
  aviso de cookies propio. Eventos: `trainer_empezar`, `trainer_hito_manos`,
  `trainer_limite_sin_cuenta`, `trainer_repaso`, `sign_up`, `login`,
  `trainer_cta_sala` (todos con `herramienta=trainer_preflop`).

## Variables de entorno

Ver `.env.example`. Obligatorias en producción: `WORDPRESS_URL`, `AUTH_SECRET`.

## Publicación en Hostinger

Es una segunda app Node.js del mismo repo, con **Root directory `trainer`**, framework
Next.js, Node 22, build script `build` y output `.next`. Hostinger compila en modo
`standalone` y conserva `next.config.ts`; no hace falta definir `output`.
Las variables `NEXT_PUBLIC_*` se fijan al compilar: si cambian, hay que volver a publicar.

El sitio publica solo cada push a la rama `claude/trainer-preflop-cash-1797872451`
(si se une a `main`, hay que cambiar la rama en Hostinger). El snippet de progreso
está instalado en atr.academy como plugin `atrpoker-trainer-progreso`.
