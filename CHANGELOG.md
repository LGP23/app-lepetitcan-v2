# Changelog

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
