import type { Servicio, Suplemento, Tamano } from "../types";

// [EN] Pricing engine: service price per size + supplements. Pure and tested.

export interface LineaPrecio {
  concepto: string;
  minutos: number;
  importe: number;
}

export interface Presupuesto {
  lineas: LineaPrecio[];
  totalMin: number;
  total: number;
  consultar: boolean;
}

const Tamanos: Tamano[] = ["Toy", "Pequeño", "Mediano", "Grande", "Gigante"];

export function tamanosValidos(): Tamano[] {
  return [...Tamanos];
}

/** Presupuesto de un servicio (por tamaño) con suplementos activos. [EN] Quote for a service at a size, with supplements. */
export function presupuestar(
  servicio: Servicio,
  tamano: Tamano,
  suplementos: Suplemento[],
  suplementoIds: string[],
): Presupuesto {
  const duracion = servicio.duracionPorTamano[tamano] ?? 0;
  const precio = servicio.precioPorTamano[tamano];
  const lineas: LineaPrecio[] = [];
  let totalMin = duracion + (servicio.bufferMinutos || 0);
  let total = 0;
  let consultar = precio == null;

  if (!consultar && precio != null) {
    total += precio;
    lineas.push({ concepto: servicio.nombre, minutos: duracion, importe: precio });
  }

  for (const id of suplementoIds) {
    const s = suplementos.find((x) => x.id === id && x.activo);
    if (!s) continue;
    totalMin += s.minutosFijos;
    total += s.precioFijo;
    lineas.push({ concepto: s.nombre, minutos: s.minutosFijos, importe: s.precioFijo });
  }

  return { lineas, totalMin, total: Math.round(total * 100) / 100, consultar };
}

/** Formatea importes en euros sin decimales si son enteros. [EN] Euro formatter. */
export function eur(importe: number): string {
  const f = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: importe % 1 === 0 ? 0 : 2,
  });
  return f.format(importe);
}
