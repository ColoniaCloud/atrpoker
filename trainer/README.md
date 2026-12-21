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

## Variables de entorno

Ver `.env.example`.
