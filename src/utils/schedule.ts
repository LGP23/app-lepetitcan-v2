import type { Bloqueo, Cita, Servicio, Trabajador, Tamano } from "../types";
import { presupuestar } from "./pricing";
import type { Suplemento } from "../types";

// [EN] Scheduling engine: real slots considering duration, buffers, supplements,
// worker shifts and blocking. Pure functions, tested.

const A_MIN = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const A_HHMM = (min: number): string =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export interface Hueco {
  inicio: string; // "HH:MM"
  fin: string;
  trabajadorId: string;
}

/** Duración total de una cita: servicio + buffer + suplementos. [EN] Total minutes for an appointment. */
export function duracionTotal(
  servicio: Servicio,
  tamano: Tamano,
  suplementos: Suplemento[],
  suplementoIds: string[],
): number {
  return presupuestar(servicio, tamano, suplementos, suplementoIds).totalMin;
}

function restaIntervalos(
  base: { ini: number; fin: number }[],
  quitar: { ini: number; fin: number }[],
): { ini: number; fin: number }[] {
  let res = base;
  for (const q of quitar) {
    const sig: { ini: number; fin: number }[] = [];
    for (const b of res) {
      if (q.fin <= b.ini || q.ini >= b.fin) sig.push(b);
      else {
        if (q.ini > b.ini) sig.push({ ini: b.ini, fin: q.ini });
        if (q.fin < b.fin) sig.push({ ini: q.fin, fin: b.fin });
      }
    }
    res = sig;
  }
  return res;
}

/** Huecos libres de un día para una mascota de un tamaño dado. [EN] Free slots for a day. */
export function huecosDia(
  fecha: string,
  tamano: Tamano,
  servicios: Servicio[],
  servicioId: string,
  suplementos: Suplemento[],
  suplementoIds: string[],
  trabajadores: Trabajador[],
  citas: Cita[],
  bloqueos: Bloqueo[],
  pasoMin = 15,
): Hueco[] {
  const servicio = servicios.find((s) => s.id === servicioId && s.activo);
  if (!servicio) return [];
  const dur = duracionTotal(servicio, tamano, suplementos, suplementoIds);
  if (dur <= 0) return [];

  const diaSemana = new Date(`${fecha}T12:00:00`).getDay();
  const resultado: Hueco[] = [];

  for (const t of trabajadores.filter((x) => x.activo)) {
    const turno = t.turnos[diaSemana];
    if (!turno) continue;

    const ocupado: { ini: number; fin: number }[] = [];

    // Citas existentes del trabajador (+buffer de cada una)
    for (const c of citas.filter((c) => c.fecha === fecha && c.trabajadorId === t.id)) {
      const ini = A_MIN(c.inicio);
      const serv = servicios.find((s) => s.id === c.servicioId);
      if (!serv) continue;
      const mascotaTamano = "Mediano" as Tamano; // v2.1: leer del registro de mascota
      const d = duracionTotal(serv, mascotaTamano, suplementos, c.suplementoIds);
      ocupado.push({ ini: ini - (serv.bufferMinutos || 0), fin: ini + d });
    }

    // Bloqueos del trabajador o globales
    for (const b of bloqueos.filter(
      (b) => b.fecha === fecha && (!b.trabajadorId || b.trabajadorId === t.id),
    )) {
      ocupado.push({ ini: A_MIN(b.inicio), fin: A_MIN(b.fin) });
    }

    const libres = restaIntervalos(
      [{ ini: A_MIN(turno.inicio), fin: A_MIN(turno.fin) }],
      ocupado,
    );

    for (const hueco of libres) {
      for (let m = hueco.ini; m + dur <= hueco.fin; m += pasoMin) {
        resultado.push({
          inicio: A_HHMM(m),
          fin: A_HHMM(m + dur),
          trabajadorId: t.id,
        });
      }
    }
  }

  return resultado.sort((a, b) => a.inicio.localeCompare(b.inicio));
}

/** Radar de no-show: 0 (fiable) a 100 (muy probable que no venga). [EN] No-show risk score. */
export function riesgoNoShow(historial: { estado: string }[]): number {
  if (historial.length === 0) return 35; // desconocido: riesgo base
  const total = historial.length;
  const ausentes = historial.filter((v) => v.estado === "ausente").length;
  const cancelados = historial.filter((v) => v.estado === "cancelada").length;
  const completados = historial.filter((v) => v.estado === "completada").length;
  if (completados === 0 && total > 0) return 60;
  const score =
    (ausentes / total) * 70 + (cancelados / total) * 40 - (completados / total) * 20;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function nivelRiesgo(score: number): "bajo" | "medio" | "alto" {
  if (score < 25) return "bajo";
  if (score < 50) return "medio";
  return "alto";
}
