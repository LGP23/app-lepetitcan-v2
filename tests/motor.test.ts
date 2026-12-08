import { describe, expect, it } from "vitest";
import { presupuestar, eur } from "../src/utils/pricing";
import { duracionTotal, riesgoNoShow, nivelRiesgo } from "../src/utils/schedule";
import type { Servicio, Suplemento } from "../src/types";

const servicio: Servicio = {
  id: "s1",
  nombre: "Baño y corte",
  duracionPorTamano: { "Toy": 60, "Pequeño": 75, "Mediano": 90, "Grande": 120, "Gigante": 150 },
  precioPorTamano: { "Toy": 35, "Pequeño": 42, "Mediano": 55, "Grande": 70 },
  bufferMinutos: 15,
  activo: true,
};

const suplementos: Suplemento[] = [
  { id: "sp1", nombre: "Desenredado", categoria: "operativo", minutosFijos: 20, precioFijo: 12, activo: true },
  { id: "sp2", nombre: "Inactivo", categoria: "cuidado", minutosFijos: 99, precioFijo: 99, activo: false },
];

describe("presupuestar", () => {
  it("suma servicio + buffer + suplementos activos", () => {
    const p = presupuestar(servicio, "Pequeño", suplementos, ["sp1", "sp2"]);
    expect(p.totalMin).toBe(75 + 15 + 20); // el inactivo no cuenta
    expect(p.total).toBe(42 + 12);
    expect(p.consultar).toBe(false);
  });

  it("marca consultar si el tamaño no tiene precio (Gigante)", () => {
    const p = presupuestar(servicio, "Gigante", suplementos, []);
    expect(p.consultar).toBe(true);
  });
});

describe("duracionTotal", () => {
  it("incluye buffer y suplementos", () => {
    expect(duracionTotal(servicio, "Mediano", suplementos, ["sp1"])).toBe(90 + 15 + 20);
  });
});

describe("riesgoNoShow", () => {
  it("sin historial = riesgo base", () => {
    expect(riesgoNoShow([])).toBe(35);
  });
  it("todo ausente = alto", () => {
    const s = riesgoNoShow([{ estado: "ausente" }, { estado: "ausente" }]);
    expect(nivelRiesgo(s)).toBe("alto");
  });
  it("historial limpio = bajo", () => {
    const s = riesgoNoShow([{ estado: "completada" }, { estado: "completada" }]);
    expect(nivelRiesgo(s)).toBe("bajo");
  });
});

describe("eur", () => {
  it("sin decimales cuando es entero", () => {
    expect(eur(42)).toMatch(/42\s€/);
  });
  it("con decimales cuando no es entero", () => {
    expect(eur(42.5)).toMatch(/42,5/);
  });
});
