import { create } from "zustand";
import type { Bloqueo, Cita, Dueno, Mascota, Servicio, Suplemento, Trabajador, Visita } from "../types";
import {
  DEMO_BLOQUEOS, DEMO_CITAS, DEMO_DUENOS, DEMO_MASCOTAS,
  DEMO_SERVICIOS, DEMO_SUPLEMENTOS, DEMO_TRABAJADORES, generarDemoVisitas,
} from "../services/demo";

// [EN] Zustand store with persistence adapter interface. v2.1: LocalAdapter
// (localStorage, already wired) can be swapped for FirebaseAdapter without
// touching the views — services read/write only through this store.

export interface EstadoData {
  duenos: Dueno[];
  mascotas: Mascota[];
  trabajadores: Trabajador[];
  servicios: Servicio[];
  suplementos: Suplemento[];
  citas: Cita[];
  bloqueos: Bloqueo[];
  visitas: Visita[];
  crearCita: (c: Omit<Cita, "id">) => void;
  cambiarEstado: (id: string, estado: Cita["estado"]) => void;
  anularCita: (id: string) => void;
  crearBloqueo: (b: Omit<Bloqueo, "id">) => void;
  toggleServicio: (id: string) => void;
}

const KEY = "lpc-v2-data";

interface Snapshot {
  duenos: Dueno[]; mascotas: Mascota[]; trabajadores: Trabajador[];
  servicios: Servicio[]; suplementos: Suplemento[]; citas: Cita[]; bloqueos: Bloqueo[];
  visitas: Visita[];
}

function cargar(): Snapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Snapshot) : null;
  } catch {
    return null;
  }
}

function guardar(s: Snapshot): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* almacenamiento no disponible: la sesión sigue en memoria */
  }
}

const demo: Snapshot = {
  duenos: DEMO_DUENOS, mascotas: DEMO_MASCOTAS, trabajadores: DEMO_TRABAJADORES,
  servicios: DEMO_SERVICIOS, suplementos: DEMO_SUPLEMENTOS,
  citas: DEMO_CITAS, bloqueos: DEMO_BLOQUEOS, visitas: generarDemoVisitas(),
};

const inicial = cargar() ?? demo;
if (!inicial.visitas) inicial.visitas = demo.visitas; // migración de snapshots antiguos

export const useData = create<EstadoData>((set, get) => ({
  ...inicial,
  crearCita: (c) => {
    const cita: Cita = { ...c, id: `c${Date.now()}` };
    set({ citas: [...get().citas, cita] });
    guardar(get());
  },
  cambiarEstado: (id, estado) => {
    set({ citas: get().citas.map((c) => (c.id === id ? { ...c, estado } : c)) });
    guardar(get());
  },
  anularCita: (id) => {
    set({ citas: get().citas.filter((c) => c.id !== id) });
    guardar(get());
  },
  crearBloqueo: (b) => {
    set({ bloqueos: [...get().bloqueos, { ...b, id: `b${Date.now()}` }] });
    guardar(get());
  },
  toggleServicio: (id) => {
    set({
      servicios: get().servicios.map((s) => (s.id === id ? { ...s, activo: !s.activo } : s)),
    });
    guardar(get());
  },
}));
