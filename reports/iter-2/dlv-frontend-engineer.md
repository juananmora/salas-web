## Skills ejecutadas

- aidlc--self-review (autoevaluación antes de send_output).

## Alcance

Cambio pedido: añadir el texto «2027» en el pie de página, sin tocar la API.

- Encaje con la spec: RF-07 ya fija «v1.0» en el pie. Se añade «2027» como elemento nuevo junto a la versión, sin quitarla. Si se pretendía sustituir «v1.0», hay que confirmarlo.
- Cambio de spec (antes del código): nuevo requisito `RF-08 Año en el pie de página` con escenario en `openspec/changes/web-ocupacion-reservas-salas/specs/page-footer/spec.md`; RF-08 añadido a `proposal.md` (What Changes); tarea `7.2` añadida y marcada en `tasks.md`.
- Iteración: `tasks.md` dice `iter-1`, pero `reports/iter-1/` ya contiene el informe de frontend de una iteración anterior; no lo sobrescribo. Este informe va en `reports/iter-2/`. No hay plan disponible para confirmarlo.

## Cambios

- `public/index.html`: `<span class="footer-year">2027</span>` dentro de `footer .footer-inner`, después de `span.footer-version`. Estático: no hay llamada a la API.
- `test/style.test.js`: «the footer shows the year 2027» (comprueba el marcado del pie).
- Sin cambios en `src/`, `scripts/`, API ni dependencias.

## Verificación

Salida de `npm test` (tras el cambio):

```
✔ the footer shows the version v1.0 (0.134751ms)
✔ the footer shows the year 2027 (0.059542ms)
ℹ tests 42
ℹ pass 42
ℹ fail 0
```

No se ha hecho prueba en navegador ni `openspec validate` (el comando no se ha ejecutado en esta stage). Sin evidencia visual del pie a 360 px.

## Brain

`aidlc-search_space` y `get_related_intents` no se han consultado en esta stage: la tarea es un cambio de una línea en un fichero del repositorio.
