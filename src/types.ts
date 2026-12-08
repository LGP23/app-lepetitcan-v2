// Le Petit Can v2 — dominio (limpiado y renombrado desde v1)
// [EN] Domain model, cleaned up from v1.

export type Tamano = "Toy" | "Pequeño" | "Mediano" | "Grande" | "Gigante";

export type EstadoCita =
  | "programada"
  | "confirmada"
  | "en-curso"
  | "completada"
  | "pendiente-confirmar"
  | "cancelada"
  | "ausente";

export interface Dueno {
  id: string;
  nombre: string;
  telefono: string;
  telefono2?: string;
  email?: string;
  ciudad?: string;
  instagram?: string;
  desde: string; // ISO fecha alta
  notas?: string;
}

export interface Mascota {
  id: string;
  duenoId: string;
  nombre: string;
  raza: string;
  tamano: Tamano;
  caracter?: string; // temperamento para el groomer
  fechaNacimiento?: string;
  alergias?: string[];
  notas?: string;
  activo: boolean;
}

export interface Trabajador {
  id: string;
  nombre: string;
  rol: "administrador" | "propietario" | "empleado";
  activo: boolean;
  /** Turno laboral semanal en minutos desde medianoche. [EN] Weekly shift in minutes from midnight. */
  turnos: Record<number, { inicio: string; fin: string }>; // 0=domingo … 6=sábado
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion?: string;
  /** Duración en minutos por tamaño (parcial: los tamaños sin entrada no se ofrecen). [EN] Duration per size, partial. */
  duracionPorTamano: Partial<Record<Tamano, number>>;
  /** Precio por tamaño; null = consultar. [EN] Price per size; null = ask. */
  precioPorTamano: Partial<Record<Tamano, number>>;
  bufferMinutos: number; // limpieza/preparación entre citas
  activo: boolean;
}

export interface Suplemento {
  id: string;
  nombre: string;
  categoria: "operativo" | "cuidado" | "estetico";
  minutosFijos: number;
  precioFijo: number;
  activo: boolean;
}

export interface Cita {
  id: string;
  fecha: string; // ISO "YYYY-MM-DD"
  inicio: string; // "HH:MM"
  mascotaId: string;
  duenoId: string;
  servicioId: string;
  suplementoIds: string[];
  trabajadorId: string;
  estado: EstadoCita;
  notas?: string;
  /** Señal de riesgo de no-show calculada 0-100. [EN] No-show risk 0-100. */
  riesgoNoShow?: number;
}

export interface Bloqueo {
  id: string;
  motivo: string;
  fecha: string;
  inicio: string; // "HH:MM"
  fin: string;
  trabajadorId?: string; // undefined = toda la peluquería
}

export interface Visita {
  id: string;
  mascotaId: string;
  fecha: string;
  servicioNombre: string;
  importe: number;
  trabajadorNombre?: string;
  notas?: string;
  /** Resultado de la visita (alimenta el radar no-show). [EN] Visit outcome, feeds the no-show radar. */
  estado: "completada" | "cancelada" | "ausente";
}
