# Changelog

## [2.1.0] — 2026-12-08 · "Atelier Vivo" (rediseño 2029, fase 1)

### Añadido (Added)
- **Atmósfera viva**: pliegos de luz en canvas con la paleta de marca — dos escenas
  distintas (ascuas trufa/coral en oscuro, aire salvia/oro en claro)
- **Momento héroe 3D**: hueso de groomer low-poly en Three.js con material PBR,
  flotación sutil y parallax amortiguado del puntero
- **Choreography GSAP**: entrada escalonada de cada vista (power3.out) + latido
  del radar + transiciones de vista con View Transitions API (con caída elegante)
- **Widget de reserva real**: `/reserva` ya no es adorno — calcula huecos con el
  mismo motor que el panel (duración por tamaño + buffers + bloqueos + turnos),
  presupuesto en vivo y solicitud con confirmación WhatsApp
- Historial de visitas real en ficha de cliente (últimas visitas con importe)
- Parámetro `?tema=claro|oscuro` para forzar tema (enlaces del widget, capturas)
- Cero datos hardcodeados: KPIs, sparkline de 7 días, radar y sugerencia de
  clientes inactivos se calculan del store (historial demo determinista de 30 días)
- Respeto estricto de `prefers-reduced-motion` y entornos headless/E2E
- Code-splitting: three.js y gsap en chunks propios (app principal 82 KB gzip)

### Corregido (Fixed)
- Typo "elInstagram del estudio" → "el Instagram del estudio"
- Cast opaco `as unknown as Visita` eliminado (historial tipado en el store)
- KPI "ingresos 7 días" ya no es un array fijo: se calcula de las visitas

## [2.0.0] — 2026-12-08

### Añadido (Added)
- Panel con KPIs vivos y sparklines SVG propias (cero dependencias de gráficos)
- Motor de agenda real: duración por tamaño + buffers + suplementos + bloqueos + turnos por trabajador → huecos libres calculados
- Radar de no-show (0-100) con badge en cita y ficha
- Fichas de atelier: alergias, carácter, historial, recordatorio WhatsApp copiable
- Calculadora de presupuesto en vivo por tamaño y suplementos
- Paleta de comandos ⌘K y atajos 1-5 para navegar
- Modo oscuro con detección del sistema
- Widget de reserva público (`reserva.html`) como entrada de build independiente
- Reglas de Firestore estrictas (corrección del hallazgo de seguridad de v1)
- CI: typecheck + tests + build en GitHub Actions
- Tests del motor de precios y agenda (Vitest)

### Cambiado (Changed)
- Arquitectura modular (features < 300 líneas) frente a los monolitos de v1
  (AdminManagementView 109 KB, ClientDetailView 103 KB)
- Paleta refinada con tokens claro/oscuro como CSS variables
- Datos por adaptador (localStorage demo → Firebase v2.1), credenciales fuera del repo

### Seguridad (Security)
- v1: `firestore.rules` con `allow read, write: if true` sobre datos personales reales —
  v2 exige autenticación, rol por colección y solicitudes públicas mínimas validadas
