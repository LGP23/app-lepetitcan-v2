import type { Bloqueo, Cita, Dueno, Mascota, Servicio, Suplemento, Trabajador, Visita } from "../types";

// [EN] Demo data so the app runs fully offline with zero credentials.
// v2.1 swaps LocalAdapter → FirebaseAdapter; shape is identical.
// Every KPI in the UI is computed from this store — no hardcoded numbers in views.

export const DEMO_DUENOS: Dueno[] = [
  { id: "d1", nombre: "Marta Puig", telefono: "+34 600 111 222", email: "marta@ejemplo.es", ciudad: "Girona", desde: "2024-03-12", instagram: "@martap" },
  { id: "d2", nombre: "Jordi Riera", telefono: "+34 600 333 444", ciudad: "Salt", desde: "2023-11-02" },
  { id: "d3", nombre: "Alba Ferrer", telefono: "+34 600 555 666", email: "alba@ejemplo.es", ciudad: "Girona", desde: "2025-01-20", notas: "Prefiere tarde." },
  { id: "d4", nombre: "Nil Castelló", telefono: "+34 600 777 888", ciudad: "Sarrià", desde: "2025-06-05" },
  { id: "d5", nombre: "Ivet Serra", telefono: "+34 600 999 000", email: "ivet@ejemplo.es", ciudad: "Girona", desde: "2024-08-19", notas: "Siempre deja agua para Nube." },
  { id: "d6", nombre: "Pol Aymerich", telefono: "+34 600 121 343", ciudad: "Bescanó", desde: "2025-02-14" },
];

export const DEMO_MASCOTAS: Mascota[] = [
  { id: "m1", duenoId: "d1", nombre: "Luna", raza: "Golden Retriever", tamano: "Grande", caracter: "Dócil, tira del cepillo si se aburre", fechaNacimiento: "2021-05-30", activo: true },
  { id: "m2", duenoId: "d2", nombre: "Kobe", raza: "Bulldog Francés", tamano: "Pequeño", caracter: "Nervioso con el secador", fechaNacimiento: "2022-02-14", alergias: ["champú con perfume"], activo: true },
  { id: "m3", duenoId: "d3", nombre: "Nala", raza: "Shih Tzu", tamano: "Pequeño", caracter: "Reina del sofá", fechaNacimiento: "2020-09-09", activo: true },
  { id: "m4", duenoId: "d1", nombre: "Rex", raza: "Pastor Alemán", tamano: "Grande", caracter: "Guardián, entra tranquilo con mordedor", fechaNacimiento: "2019-06-01", activo: true },
  { id: "m5", duenoId: "d4", nombre: "Pip", raza: "Mestizo pequeño", tamano: "Toy", caracter: "Rapidísimo, premiar con trocitos", fechaNacimiento: "2023-01-03", activo: true },
  { id: "m6", duenoId: "d5", nombre: "Nube", raza: "Caniche Mediano", tamano: "Mediano", caracter: "Entra peludo, sale nube", fechaNacimiento: "2021-11-11", activo: true },
  { id: "m7", duenoId: "d6", nombre: "Buffy", raza: "Yorkshire Terrier", tamano: "Toy", caracter: "Vibrante pero buena con la tijera", fechaNacimiento: "2018-04-22", activo: true },
];

export const DEMO_TRABAJADORES: Trabajador[] = [
  { id: "t1", nombre: "Iliana (propietaria)", rol: "propietario", activo: true, turnos: { 1: { inicio: "09:00", fin: "18:00" }, 2: { inicio: "09:00", fin: "18:00" }, 3: { inicio: "09:00", fin: "18:00" }, 4: { inicio: "09:00", fin: "18:00" }, 5: { inicio: "09:00", fin: "16:00" }, 6: { inicio: "10:00", fin: "14:00" } } },
  { id: "t2", nombre: "Núria (groomer)", rol: "empleado", activo: true, turnos: { 1: { inicio: "10:00", fin: "19:00" }, 2: { inicio: "10:00", fin: "19:00" }, 3: { inicio: "10:00", fin: "19:00" }, 4: { inicio: "10:00", fin: "19:00" }, 5: { inicio: "10:00", fin: "17:00" } } },
];

export const DEMO_SERVICIOS: Servicio[] = [
  { id: "s1", nombre: "Baño y corte completo", descripcion: "Baño, secado, corte a tijera/máquina y acabado", duracionPorTamano: { "Toy": 60, "Pequeño": 75, "Mediano": 90, "Grande": 120, "Gigante": 150 }, precioPorTamano: { "Toy": 35, "Pequeño": 42, "Mediano": 55, "Grande": 70, "Gigante": 90 }, bufferMinutos: 15, activo: true },
  { id: "s2", nombre: "Baño hygienic", descripcion: "Baño, desmelgado y limpieza de zonas íntimas", duracionPorTamano: { "Toy": 45, "Pequeño": 50, "Mediano": 60, "Grande": 80, "Gigante": 100 }, precioPorTamano: { "Toy": 25, "Pequeño": 30, "Mediano": 38, "Grande": 48, "Gigante": 60 }, bufferMinutos: 10, activo: true },
  { id: "s3", nombre: "Corte de tijera premium", descripcion: "Estilismo escultural a tijera completa", duracionPorTamano: { "Toy": 90, "Pequeño": 105, "Mediano": 130, "Grande": 165, "Gigante": 190 }, precioPorTamano: { "Toy": 55, "Pequeño": 65, "Mediano": 80, "Grande": 100, "Gigante": 125 }, bufferMinutos: 20, activo: true },
  { id: "s4", nombre: "Stripping / hand-stripping", descripcion: "Técnica de arrancado manual para razas duras", duracionPorTamano: { "Mediano": 120, "Grande": 150, "Gigante": 180 }, precioPorTamano: { "Mediano": 95, "Grande": 120, "Gigante": 140 }, bufferMinutos: 15, activo: true },
];

export const DEMO_SUPLEMENTOS: Suplemento[] = [
  { id: "sp1", nombre: "Desenredado intenso", categoria: "operativo", minutosFijos: 20, precioFijo: 12, activo: true },
  { id: "sp2", nombre: "Mascarilla hidratante", categoria: "cuidado", minutosFijos: 10, precioFijo: 8, activo: true },
  { id: "sp3", nombre: "Spa facial canino", categoria: "estetico", minutosFijos: 10, precioFijo: 10, activo: true },
  { id: "sp4", nombre: "Corte de uñas", categoria: "operativo", minutosFijos: 5, precioFijo: 5, activo: true },
];

export const DEMO_CITAS: Cita[] = [
  { id: "c1", fecha: "2026-12-08", inicio: "09:30", mascotaId: "m1", duenoId: "d1", servicioId: "s1", suplementoIds: ["sp2"], trabajadorId: "t1", estado: "confirmada" },
  { id: "c2", fecha: "2026-12-08", inicio: "11:30", mascotaId: "m2", duenoId: "d2", servicioId: "s2", suplementoIds: ["sp4"], trabajadorId: "t2", estado: "pendiente-confirmar", riesgoNoShow: 45 },
  { id: "c3", fecha: "2026-12-08", inicio: "16:00", mascotaId: "m3", duenoId: "d3", servicioId: "s3", suplementoIds: ["sp2", "sp3"], trabajadorId: "t2", estado: "programada" },
  { id: "c4", fecha: "2026-12-08", inicio: "12:00", mascotaId: "m6", duenoId: "d5", servicioId: "s1", suplementoIds: [], trabajadorId: "t1", estado: "programada" },
  { id: "c5", fecha: "2026-12-09", inicio: "10:00", mascotaId: "m4", duenoId: "d1", servicioId: "s1", suplementoIds: ["sp1"], trabajadorId: "t1", estado: "programada", riesgoNoShow: 20 },
  { id: "c6", fecha: "2026-12-09", inicio: "12:30", mascotaId: "m5", duenoId: "d4", servicioId: "s2", suplementoIds: [], trabajadorId: "t2", estado: "confirmada" },
];

export const DEMO_BLOQUEOS: Bloqueo[] = [
  { id: "b1", motivo: "Almuerzo", fecha: "2026-12-08", inicio: "14:00", fin: "15:00", trabajadorId: "t1" },
  { id: "b2", motivo: "Formación grooming", fecha: "2026-12-09", inicio: "13:00", fin: "15:00" },
];

/**
 * Historial demo generado de forma determinista (misma seed = mismos datos):
 * ~30 días de visitas reales del atelier para que KPIs y sparklines vengan
 * SIEMPRE del store, nunca de arrays fijos en las vistas.
 * [EN] Deterministic demo visit history (~30 days) — all KPIs compute from this.
 */
export function generarDemoVisitas(): Visita[] {
  const hoy = new Date("2026-12-08T12:00:00");
  const plantas: { mascotaId: string; servicioNombre: string; importe: number; trabajador: string }[] = [
    { mascotaId: "m1", servicioNombre: "Baño y corte completo", importe: 82, trabajador: "Iliana" },
    { mascotaId: "m2", servicioNombre: "Baño hygienic", importe: 38, trabajador: "Núria" },
    { mascotaId: "m3", servicioNombre: "Corte de tijera premium", importe: 93, trabajador: "Núria" },
    { mascotaId: "m4", servicioNombre: "Baño y corte completo", importe: 82, trabajador: "Iliana" },
    { mascotaId: "m5", servicioNombre: "Baño hygienic", importe: 25, trabajador: "Núria" },
    { mascotaId: "m6", servicioNombre: "Baño y corte completo", importe: 55, trabajador: "Iliana" },
    { mascotaId: "m7", servicioNombre: "Corte de tijera premium", importe: 55, trabajador: "Núria" },
  ];

  const visitas: Visita[] = [];
  let n = 0;
  for (let dias = 29; dias >= 0; dias--) {
    // Ciclo determinista: menos carga los domingos, pico medio
    const f = new Date(hoy);
    f.setDate(f.getDate() - dias);
    const dow = f.getDay();
    const carga = dow === 0 ? 1 : dow === 6 ? 2 : 3 + ((n * 7) % 3);
    for (let i = 0; i < carga; i++) {
      const p = plantas[(n * 3 + i) % plantas.length];
      // Historial de comportamiento: Kobe (m2) acumula ausencias, resto sale bien
      const estado = p.mascotaId === "m2" && i === carga - 1 && (n % 3 === 0)
        ? "ausente"
        : p.mascotaId === "m2" && i === carga - 1 && (n % 4 === 1)
          ? "cancelada"
          : "completada";
      const fechaISO = f.toISOString().slice(0, 10);
      visitas.push({
        id: `v${fechaISO}-${i}-${p.mascotaId}`,
        mascotaId: p.mascotaId,
        fecha: fechaISO,
        servicioNombre: p.servicioNombre,
        importe: estado === "completada" ? p.importe : 0,
        trabajadorNombre: p.trabajador,
        estado,
        ...(p.mascotaId === "m2" && estado === "ausente" ? { notas: "No vino: dueño avisó tarde" } : {}),
      });
      n++;
    }
  }
  return visitas;
}
