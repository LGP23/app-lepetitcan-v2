import { useEffect, useMemo, useRef, useState } from "react";
import { useData } from "../stores/data";
import type { VistaId } from "./App";

// [EN] Minimal ⌘K command palette: navigation + search across clients and pets.
// Dependency-free; keyboard first (↑ ↓ Enter Esc).

interface Comando {
  id: string;
  etiqueta: string;
  grupo: string;
  accion: () => void;
}

export function PaletaComandos({ abierto, cerrar, irA }: { abierto: boolean; cerrar: () => void; irA: (v: VistaId) => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const mascotas = useData((s) => s.mascotas);
  const duenos = useData((s) => s.duenos);

  useEffect(() => {
    if (abierto) {
      setQ("");
      setSel(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [abierto]);

  const comandos = useMemo<Comando[]>(() => {
    const base: Comando[] = [
      { id: "nav-panel", etiqueta: "Ir al Panel", grupo: "Navegación", accion: () => irA("dashboard") },
      { id: "nav-agenda", etiqueta: "Ir a la Agenda", grupo: "Navegación", accion: () => irA("agenda") },
      { id: "nav-clientes", etiqueta: "Ir a Clientes", grupo: "Navegación", accion: () => irA("clientes") },
      { id: "nav-servicios", etiqueta: "Ir a Servicios", grupo: "Navegación", accion: () => irA("servicios") },
      { id: "nav-ajustes", etiqueta: "Ir a Ajustes", grupo: "Navegación", accion: () => irA("ajustes") },
    ];
    const buscar = q.trim().toLowerCase();
    const mascotasQ = mascotas
      .filter((m) => !buscar || m.nombre.toLowerCase().includes(buscar) || m.raza.toLowerCase().includes(buscar))
      .slice(0, 6)
      .map((m) => ({
        id: `masc-${m.id}`,
        etiqueta: `${m.nombre} · ${m.raza}`,
        grupo: "Mascotas",
        accion: () => irA("clientes"),
      }));
    const duenosQ = duenos
      .filter((d) => buscar && d.nombre.toLowerCase().includes(buscar))
      .slice(0, 4)
      .map((d) => ({ id: `duen-${d.id}`, etiqueta: d.nombre, grupo: "Clientes", accion: () => irA("clientes") }));
    return [...base, ...mascotasQ, ...duenosQ].filter(
      (c) => !buscar || c.etiqueta.toLowerCase().includes(buscar) || c.grupo === "Navegación",
    );
  }, [q, mascotas, duenos, irA]);

  if (!abierto) return null;

  const mover = (d: number) => setSel((s) => (s + d + comandos.length) % comandos.length);
  const ejecutar = (c: Comando | undefined) => {
    if (!c) return;
    c.accion();
    cerrar();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Paleta de comandos" className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]" onClick={cerrar}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface" style={{ boxShadow: "var(--shadow)" }} onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); mover(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); mover(-1); }
            else if (e.key === "Enter") { e.preventDefault(); ejecutar(comandos[sel]); }
            else if (e.key === "Escape") cerrar();
          }}
          placeholder="Buscar clientes, mascotas o ir a…"
          className="w-full border-b border-line bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-ink-muted"
        />
        <ul className="max-h-80 overflow-y-auto p-1.5" role="listbox">
          {comandos.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-muted">Sin resultados para “{q}”</li>}
          {comandos.map((c, i) => (
            <li key={c.id} role="option" aria-selected={i === sel}>
              <button
                onMouseEnter={() => setSel(i)}
                onClick={() => ejecutar(c)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${i === sel ? "bg-truffle text-truffle-ink" : "hover:bg-surface-2"}`}
              >
                {c.etiqueta}
                <span className={`text-[10px] uppercase tracking-wide ${i === sel ? "opacity-70" : "text-ink-muted"}`}>{c.grupo}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
