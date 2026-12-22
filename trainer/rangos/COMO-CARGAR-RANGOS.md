# Cómo cargar o corregir rangos del Trainer Preflop

Guía para el coach o para quien cargue los rangos. **No hace falta saber programar.**

Hay **un archivo por nivel**, en esta misma carpeta:

| Archivo | Nivel |
|---|---|
| `microlimites.txt` | Microlímites (NL2 – NL10) |
| `mid-stakes.txt` | Mid-Stakes (NL25 – NL200) |

Son archivos de texto común: se abren con el Bloc de notas, TextEdit, o directamente
desde GitHub con el botón del lápiz ✏️ (“Edit this file”).

---

## 1. Datos del archivo (arriba de todo)

```
titulo: Microlímites NL2-NL10
estado: provisorio
fuente: Rangos de Dogthor para ATR Poker, actualizados 01/2027
formato: 6-max cash · 100bb
```

- **estado**: `provisorio` mientras los rangos sean de prueba. El trainer muestra el
  aviso “Rangos provisorios – no calibrados”. Cuando el coach los apruebe, cambiar a
  `validado` para que el aviso desaparezca.
- `a confirmar`: rangos reales de ATR que un coach todavía no aprobó. El trainer lo
  avisa con otro texto.
- **fuente**: de dónde salen los rangos (coach, solver, programa).

## 2. Spots (situaciones)

Cada situación empieza con un **encabezado entre corchetes** y abajo las acciones.
Las posiciones son: `UTG`, `MP` (también se acepta `HJ`), `CO`, `BTN`, `SB`, `BB`.

| Situación | Encabezado | Acciones posibles |
|---|---|---|
| Nadie entró antes (RFI) | `[RFI CO]` | `Raise` (y `Limp` solo desde SB) |
| Alguien abrió antes | `[vs open BTN vs CO]` → soy BTN, abrió CO | `3bet`, `Call` |
| Abrí y me 3-betearon | `[vs 3bet CO vs BTN]` → abrí en CO, BTN me 3-beteó | `4bet`, `Call` |
| Alguien abrió y otro pagó | `[squeeze BB vs CO + BTN]` → soy BB, abrió CO, pagó BTN | `Squeeze`, `Call` |

**Todo lo que no aparece en ninguna acción es Fold.** No hace falta escribir el Fold.

Ejemplo:

```
[vs open BTN vs CO]
3bet: JJ+, AQs+, AKo, A5s, A4s
Call: TT-22, AJs-A9s, KTs+, QTs+, JTs, T9s, 98s, AJo-ATo, KQo
```

## 3. Cómo escribir las manos

Se usa la notación habitual de poker, separando con comas:

| Escribís | Significa |
|---|---|
| `AKs` / `AKo` / `AK` | AK suited / offsuit / las dos |
| `77+` | 77, 88, 99, TT, JJ, QQ, KK, AA |
| `QQ-88` | QQ, JJ, TT, 99, 88 |
| `ATs+` | ATs, AJs, AQs, AKs |
| `KTs-K7s` | KTs, K9s, K8s, K7s |
| `AQo+` | AQo, AKo |

El 10 se escribe `T` (también se acepta `10`). Mayúsculas o minúsculas da igual.

## 4. Manos mixtas (frecuencias)

Si una mano se juega a veces de una forma y a veces de otra, se pone el porcentaje
después de la mano, con dos puntos o con espacio y `%`:

```
[vs open BTN vs CO]
3bet: A5s:50, AQo 30%
Call: A5s:50, AQo 70%
```

- A5s: 50% 3-bet, 50% call.
- AQo: 30% 3-bet, 70% call.
- Si las frecuencias de una mano suman menos de 100, el resto es Fold
  (ej. `Raise: A5o:40` → 40% raise, 60% fold).
- Nunca pueden sumar más de 100.

Se pueden repetir líneas de la misma acción (por ejemplo, una línea de `Raise` para
lo que va al 100% y otra para lo mixto), siempre que una mano no aparezca dos veces
en la misma acción.

## 5. Comentarios

Todo lo que va después de `#` se ignora. Sirve para notas:

```
# Rangos revisados por Dogthor el 10/01
[RFI UTG]
Raise: 66+, ATs+, KTs+, QTs+, JTs, AJo+, KQo   # sin offsuit débiles
```

## 6. Verificar antes de publicar

Cada vez que se publica el trainer, los rangos se verifican solos. **Si hay un error,
la publicación se frena** y los rangos rotos nunca llegan a los jugadores. El mensaje
dice la línea y qué está mal, por ejemplo:

```
✗ línea 58: [vsopen-bb-vs-sb] KQs: las frecuencias suman 200% (máximo 100%)
✗ línea 12: "AKz" no es una mano válida
```

Quien tenga el proyecto instalado también puede verificarlos a mano con:

```
cd trainer
npm run verificar-rangos
```

El verificador además muestra un resumen de cada spot (qué % de manos va a cada
acción), útil para comparar con la tabla original del coach.

## ¿Tenés los rangos en otro formato?

Si vienen en planilla, imágenes o exportados de un programa (GTO Wizard, Simple
Preflop, Flopzilla, etc.), pasáselos al equipo técnico. Muchos programas exportan
exactamente esta notación (`AA,AKs,KQo:0.5`), y en ese caso alcanza con copiar y pegar.
