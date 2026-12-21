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

## Rangos

Los rangos actuales son **datos de ejemplo** (`estado: provisorio`) y el trainer lo
avisa en pantalla. Para cargar los definitivos ver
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

## Variables de entorno

Ver `.env.example`. Obligatorias en producción: `WORDPRESS_URL`, `AUTH_SECRET`.
