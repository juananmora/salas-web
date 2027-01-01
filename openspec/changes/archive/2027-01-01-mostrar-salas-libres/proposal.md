# Proposal: Mostrar cuántas salas quedan libres

Slug: mostrar-salas-libres

## Why

En la web de reservas no se ve de un vistazo cuántas salas están libres en el día elegido: hay que recorrer la lista de tarjetas. Un contador en la cabecera («2 de 3 salas libres») responde la pregunta más frecuente sin cambiar la API ni añadir dependencias. Origen: [[adlc-solicitud]].

## What Changes

- **RF-01** Mostrar en la cabecera de la web cuántas salas están libres en la fecha elegida, con el formato «N de M salas libres», donde M es el número de salas válidas de `GET /rooms` y N las que no tienen ninguna reserva ese día en `GET /reservations?date=`.
- **RF-02** El contador se recalcula con la misma carga que la ocupación: al cambiar el día, al pulsar «Recargar» y tras una reserva confirmada. Si la respuesta de una petición anterior llega tarde, no cambia el contador (la lógica «solo la última petición cuenta» de la página).
- **RF-03** Si no se puede leer `GET /rooms` o `GET /reservations`, el contador no muestra un número falso: se muestra un texto neutro («No se puede calcular la disponibilidad ahora») y se limpia mientras se carga. Si la API responde sin salas, el contador se oculta y no muestra «0 de 0».
- **RNF-01** El cálculo es una función pura en `src/occupancy.js` que recibe salas y reservas ya validadas por `src/api.js`; las reservas con una sala desconocida no cuentan como ocupación.
- **RNF-02** El texto se escribe con `textContent` (no con HTML), y el contador no añade dependencias, endpoints ni cambios en la API.
- **RNF-03** Cada comportamiento nuevo llega con tests unitarios en `npm test` y cobertura de líneas de al menos el 80 % en el código nuevo.

**Fuera de alcance:** disponibilidad por franjas horarias («libre ahora»), cambios en `GET /rooms`, `GET /reservations` o `POST /reservations`, nuevas dependencias y cambios en la reserva.

**Decisiones propuestas (pendientes de confirmar en la gate):** «libre» significa sin ninguna reserva en el día, como el texto «Libre todo el día» que ya muestra la web; el contador va en `<header>`, bajo la descripción, y lee el selector `#day`.

## Capabilities

### New Capabilities

- `room-availability-summary`: resumen de salas libres en la fecha elegida, mostrado en la cabecera (RF-01, RF-02, RF-03). Su spec delta se escribe en la siguiente stage.

### Modified Capabilities

Ninguna. La spec viva `list-page` no cambia su comportamiento; el cambio solo añade el contador.

## Impact

- **Código:** `src/occupancy.js` (función de conteo), `src/app.js` (actualiza el contador en `showDay`), `public/index.html` (elemento en `<header>`), `public/styles.css` si hace falta estilo, y `test/` (tests unitarios del conteo y de los textos de estado).
- **APIs:** ninguna cambia; se usan `GET /rooms` y `GET /reservations?date=` como ya se usan.
- **Datos:** ninguno persistente.
- **Dependencias:** ninguna nueva.
- **Usuarios:** personas que reservan salas desde escritorio y móvil.
- **Despliegue:** sin cambios.
- **Coordinación:** el cambio `web-ocupacion-reservas-salas` (abierto, iter-1) modifica los mismos ficheros (`src/app.js`, `public/index.html`, `src/occupancy.js`). Este cambio debe integrarse después de aquel o rebasarse sobre él; no se ha verificado el orden de merge.

```yaml
requirements:
  - id: RF-01
    title: 'Contador de salas libres en la cabecera'
    category: functional
    priority: must-have
    description: 'La cabecera muestra «N de M salas libres» para la fecha elegida, con M las salas válidas de GET /rooms y N las que no tienen reservas ese día.'
    acceptance_criteria:
      - 'Con 3 salas y 1 sala reservada ese día, el contador muestra «2 de 3 salas libres»'
      - 'Con todas las salas libres, el contador muestra «3 de 3 salas libres»'
  - id: RF-02
    title: 'Contador actualizado con la ocupación'
    category: functional
    priority: must-have
    description: 'El contador se recalcula al cambiar el día, al recargar y tras una reserva confirmada, y una respuesta antigua no lo sobrescribe.'
    acceptance_criteria:
      - 'Cambiar el día recalcula el contador con las reservas de ese día'
      - 'Una respuesta de una petición anterior no cambia el contador'
  - id: RF-03
    title: 'Contador sin datos falsos ante error o lista vacía'
    category: functional
    priority: must-have
    description: 'Si la API falla, el contador muestra un texto neutro; si no hay salas, se oculta.'
    acceptance_criteria:
      - 'Con error de red o HTTP el contador no muestra ningún número'
      - 'Con GET /rooms vacío el contador queda oculto y no muestra 0 de 0'
  - id: RNF-01
    title: 'Cálculo puro sobre datos validados'
    category: non-functional
    priority: must-have
    description: 'El conteo es una función pura en src/occupancy.js; las reservas con sala desconocida no cuentan.'
    acceptance_criteria:
      - 'Una reserva cuya sala no existe en la lista no reduce el número de salas libres'
  - id: RNF-02
    title: 'Sin cambios en la API ni dependencias nuevas'
    category: constraint
    priority: must-have
    description: 'El texto se escribe con textContent; no se añaden dependencias, endpoints ni cambios en la API.'
    acceptance_criteria:
      - 'package.json no gana bloque dependencies'
      - 'El contador se escribe con textContent'
  - id: RNF-03
    title: 'Tests y cobertura del código nuevo'
    category: non-functional
    priority: must-have
    description: 'Cada comportamiento nuevo llega con tests unitarios y cobertura de líneas de al menos el 80 % en el código nuevo.'
    acceptance_criteria:
      - 'npm test pasa'
      - 'La cobertura de líneas del código nuevo es al menos del 80 %'
```
