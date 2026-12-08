# Diseño — Le Petit Can v2 ("Atelier")

> [EN] Design system, architecture and roadmap for Le Petit Can v2.

## 1. Concepto

**"Le Petit Can · Atelier"** — la app deja de ser un panel funcional y pasa a
ser el **atelier digital** de la peluquería: cada mascota con su ficha de obra,
cada cita como una sesión en el estudio, la agenda como un tablero de
encargos. Misma marca, nivel superior.

Tres principios:

1. **Calma antes que ruido** — el peluquero mira la pantalla entre tijeras y
   secadores: jerarquía clara, 2 niveles máximo, cero decoración gratuita.
2. **Manos ocupadas, teclado cerca** — atajos globales, paleta de comandos
   (`⌘K`), todo alcanzable en ≤ 2 clics.
3. **Datos honestos** — números vivos (KPIs con sparkline), estados con causa
   ("pendiente por confirmar WhatsApp"), nunca cifras huérfanas.

## 2. Paleta de colores

Continuidad con v1 (marrón trufa + salvia) refinada hacia un atelier
premium. Contrastes AA sobre `ivory` y sobre `night`.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `bg` | `#FAF7F2` ivory | `#161310` night | Fondo app |
| `surface` | `#FFFFFF` | `#211D19` | Tarjetas, paneles |
| `surface-2` | `#F1EDE6` | `#2A2521` | Sub-paneles, hover |
| `ink` | `#1C1917` | `#F3EEE7` | Texto principal |
| `ink-muted` | `#7A6F66` | `#A89E93` | Texto secundario |
| `truffle` | `#6E4F3D` | `#D9B8A3` | Primario (marca, CTA estructural) |
| `sage` | `#4A7A5A` | `#8FC79E` | Confirmado, éxito, online |
| `coral` | `#E07856` | `#F09B7C` | Acento vivo: CTA principal, atención |
| `gold` | `#D9A441` | `#E6C273` | Premium, fidelidad, estrellas |
| `sky` | `#4E8FB0` | `#8CC4DC` | Info, programado |
| `rose` | `#C25E5E` | `#E89A9A` | Cancelado, riesgo, error |
| `line` | `#E5DFD6` | `#3A332D` | Bordes, divisores |

Estados de cita: `programada=sky` · `confirmada=sage` · `en-curso=coral` ·
`completada=truffle` · `pendiente-confirmar=gold` · `cancelada/ausente=rose`.

Tipografía: **Playfair Display** (titulares, continuidad de marca) +
**Manrope** (UI/datos). Radio: `8/14/22px`. Sombras: una sola, difusa,
tono cálido.

## 3. Arquitectura

```
src/
  styles/tokens.css      ← paleta clara/oscura como CSS variables
  types.ts               ← dominio (heredado y limpiado de v1)
  utils/schedule.ts      ← motor de huecos: buffers, suplementos, bloqueos
  utils/pricing.ts       ← precios por tamaño + suplementos (testado)
  stores/data.ts         ← Zustand + adaptador de persistencia
  services/adapter.ts    ← interfaz DataAdapter: LocalAdapter (offline) / FirebaseAdapter (prod)
  features/dashboard/    agenda/ clientes/ servicios/ ajustes/
  components/            ← primitivas (Card, Badge, Sparkline, EmptyState...)
```

Reglas: ningún componente >300 líneas; solo lógica de agenda/precios en
`utils` con tests; credenciales **jamás** en el repo (`adapter.ts` las lee de
`import.meta.env`).

## 4. Seguridad (correcciones v1 → v2)

| v1 (hallazgo) | v2 |
|---|---|
| `firestore.rules`: `allow read, write: if true` ⛔ | Reglas por colección: lectura/escritura solo con `request.auth != null` + validación de campos |
| Credenciales Firebase en el repo | `.env.local` fuera de git + `.env.example` sin valores |
| Sin roles aplicados | `role` en el token; reglas comprueban `administrador|propietario|empleado` |

## 5. Funcionalidades puntero (v2.0)

- **Paleta de comandos ⌘K** — navegar, crear cita, buscar cliente sin ratón.
- **Modo oscuro real** con detección del sistema.
- **Motor de agenda v2** — duración por tamaño + suplementos (tiempo y precio)
  + buffers + bloqueos por trabajador → huecos reales, no estimados.
- **Radar de no-show** — puntuación de riesgo por historial (ausencias,
  confirmaciones tardías); badge visible en la cita y en la ficha.
- **Recordatorio WhatsApp** — plantilla pre-rellena por cita (pegar en Chatwoot).
- **Sparklines SVG propias** (cero dependencias de gráficos) en KPIs.
- **Widget de reserva embebible** (`/reserva`) independiente del panel.
- **PWA instalable** + responsive de teléfono a escritorio.
- **A11y AA** — foco visible, roles ARIA, contraste verificado.

## 6. Roadmap (fases)

| Fase | Contenido | Estado |
|---|---|---|
| v2.0 | Núcleo: atelier, agenda, clientes, servicios, ajustes, widget, seguridad | Esta entrega |
| v2.1 | Adaptador Firebase en vivo + login con roles | Siguiente |
| v2.2 | Omnicanal (Chatwoot/WhatsApp/Meta) con patrón verificado | Planificado |
| v2.3 | Odoo: facturas y productos sincronizados | Planificado |
| v2.4 | Pagos/señas online (Stripe) | Planificado |

## 7. Pipeline

- CI GitHub Actions: `typecheck → build → test` en cada push y PR.
- Convenciones: commits `feat|fix|chore|docs:` · semver en `CHANGELOG.md`.
- Rama `main` protegida conceptualmente; entregas verificadas antes de push.
