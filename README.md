# Le Petit Can · Atelier — v2

> [ES] Gestión premium de peluquería canina: agenda con motor de huecos real,
> fichas de atelier, tarifa por tamaños con suplementos, radar de no-show y
> widget de reserva público. Offline-first, cero credenciales en el repo.
>
> [EN] Premium dog-grooming studio manager: real-slot scheduling engine,
> atelier dossiers, size-based pricing with supplements, no-show radar and a
> public booking widget. Offline-first, zero credentials in the repo.

**Stack:** React 19 · TypeScript strict · Tailwind 4 · Zustand · Vite 6 · Vitest

## Arrancar

```bash
npm install
npm run dev        # panel: http://localhost:5173
```

Widget de reserva: `http://localhost:5173/reserva.html` (embebible en www.lepetitcan.es).

## Qué incluye v2.0

| Módulo | Qué hace |
|---|---|
| **Panel** | KPIs vivos con sparklines, citas de hoy, facturación prevista, radar no-show |
| **Agenda** | Tablero del día + **huecos libres calculados de verdad** (duración por tamaño + buffers + suplementos + bloqueos + turnos por trabajador) |
| **Clientes** | Fichas de atelier: mascotas, alergias, carácter, historial, riesgo no-show y **recordatorio WhatsApp listo para copiar** |
| **Servicios** | Tarifa por tamaño con **calculadora en vivo** de presupuesto |
| **Ajustes** | Equipo, bloqueos de agenda, estado de datos |
| **⌘K** | Paleta de comandos global (navegar, buscar clientes y mascotas) |
| **Tema** | Claro/oscuro con detección del sistema |

Diseño completo en [DISENO.md](DISENO.md) — paleta, tokens y decisiones.

## Seguridad (herencia de v1 corregida)

- `firestore.rules` **estrictas**: nada legible/escribible sin auth; datos
  personales solo para staff; reservas públicas vía solicitud mínima validada.
- Credenciales por `.env.local` (ver `.env.example`) — jamás en el repo.
- v1 tenía `allow read, write: if true` — documentado como hallazgo, corregido aquí.

## Pipeline

```bash
npm run typecheck   # TypeScript estricto
npm test            # Vitest: motor de precios y agenda
npm run build       # build de producción (panel + widget)
```

CI en GitHub Actions (`typecheck → test → build`) en cada push y PR.

## Roadmap

- **v2.1** — Firebase en vivo + login con roles (las reglas ya están listas)
- **v2.2** — Omnicanal Chatwoot/WhatsApp (patrón verificado del cliente)
- **v2.3** — Odoo: facturas y productos
- **v2.4** — Señas online (Stripe)

## Changelog

Ver [CHANGELOG.md](CHANGELOG.md). Licencia MIT.
