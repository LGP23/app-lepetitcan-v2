import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Command, Dog, Home, Moon, Scissors, Settings2, Sun, Users } from "lucide-react";
import { useData } from "../stores/data";
import { Dashboard } from "../features/dashboard/Dashboard";
import { Agenda } from "../features/agenda/Agenda";
import { Clientes } from "../features/clientes/Clientes";
import { Servicios } from "../features/servicios/Servicios";
import { Ajustes } from "../features/ajustes/Ajustes";
import { PaletaComandos } from "../components/PaletaComandos";
import { Atmosfera } from "../components/Atmosfera";
import { entrada } from "../components/motion";

// [EN] App shell: living atmosphere, cinematic view transitions (View
// Transitions API with GSAP fallback), theme as two distinct scenes.

type VistaId = "dashboard" | "agenda" | "clientes" | "servicios" | "ajustes";
export type { VistaId };

const VISTAS: { id: VistaId; nombre: string; icono: React.ComponentType<{ size?: number | string }> }[] = [
  { id: "dashboard", nombre: "Panel", icono: Home },
  { id: "agenda", nombre: "Agenda", icono: CalendarDays },
  { id: "clientes", nombre: "Clientes", icono: Users },
  { id: "servicios", nombre: "Servicios", icono: Scissors },
  { id: "ajustes", nombre: "Ajustes", icono: Settings2 },
];

function useTema(): [boolean, () => void] {
  const [oscuro, setOscuro] = useState(() => {
    // ?tema=claro|oscuro permite forzar el tema (capturas, enlaces del widget)
    const param = new URLSearchParams(window.location.search).get("tema");
    if (param === "claro") return false;
    if (param === "oscuro") return true;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", oscuro);
  }, [oscuro]);
  return [oscuro, () => setOscuro((v) => !v)];
}

export function App() {
  const [vista, setVista] = useState<VistaId>("dashboard");
  const [temaOscuro, alternarTema] = useTema();
  const [paletaAbierta, setPaletaAbierta] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const citas = useData((s) => s.citas);

  /** Transición de vista cinematográfica: View Transitions API si existe, GSAP si no. */
  const vistaRef = useRef<VistaId>("dashboard");
  const irConTransicion = (destino: VistaId) => {
    if (destino === vistaRef.current) return;
    vistaRef.current = destino;
    const aplicar = () => setVista(destino);
    if (document.startViewTransition) {
      document.startViewTransition(aplicar);
    } else {
      aplicar();
    }
  };

  // Choreography de entrada en cada cambio de vista (después del swap del DOM)
  useEffect(() => {
    const id = requestAnimationFrame(() => entrada(mainRef.current));
    return () => cancelAnimationFrame(id);
  }, [vista]);

  const pendientes = useMemo(
    () => citas.filter((c) => c.estado === "pendiente-confirmar").length,
    [citas],
  );

  useEffect(() => {
    const enInput = (e: Event) => e.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletaAbierta((v) => !v);
        return;
      }
      if (enInput(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const num = Number(e.key);
      if (num >= 1 && num <= VISTAS.length) irConTransicion(VISTAS[num - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen">
      {/* Atmósfera viva: dos escenas distintas según tema */}
      <Atmosfera oscuro={temaOscuro} />

      {/* Barra lateral */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface px-3 py-5 md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <Dog size={22} className="text-truffle" aria-hidden="true" />
          <div>
            <p className="font-[family-name:var(--font-display)] text-lg leading-none">Le Petit Can</p>
            <p className="text-[11px] tracking-wide text-ink-muted uppercase">Atelier · v2</p>
          </div>
        </div>
        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          {VISTAS.map((v, i) => (
            <button
              key={v.id}
              onClick={() => irConTransicion(v.id)}
              aria-current={vista === v.id ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                vista === v.id ? "bg-truffle text-truffle-ink font-semibold" : "hover:bg-surface-2 text-ink"
              }`}
            >
              <v.icono size={17} />
              {v.nombre}
              {v.id === "agenda" && pendientes > 0 && (
                <span className="ml-auto rounded-full bg-coral px-1.5 text-[10px] font-bold text-coral-ink">{pendientes}</span>
              )}
              <span className="ml-auto text-[10px] text-ink-muted opacity-60">{i + 1}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-1">
          <button
            onClick={() => setPaletaAbierta(true)}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-ink-muted hover:bg-surface-2"
          >
            <Command size={13} /> Paleta de comandos
            <kbd className="ml-auto rounded border border-line px-1">⌘K</kbd>
          </button>
          <button
            onClick={alternarTema}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-muted hover:bg-surface-2"
            aria-pressed={temaOscuro}
          >
            {temaOscuro ? <Sun size={14} /> : <Moon size={14} />} Tema {temaOscuro ? "claro" : "oscuro"}
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <main ref={mainRef} className="relative min-w-0 flex-1 px-4 pb-16 pt-5 md:px-8">
        {vista === "dashboard" && <Dashboard irA={irConTransicion} />}
        {vista === "agenda" && <Agenda />}
        {vista === "clientes" && <Clientes />}
        {vista === "servicios" && <Servicios />}
        {vista === "ajustes" && <Ajustes />}
      </main>

      {/* Navegación móvil */}
      <nav aria-label="Navegación móvil" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface md:hidden">
        {VISTAS.map((v) => (
          <button
            key={v.id}
            onClick={() => irConTransicion(v.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] ${vista === v.id ? "text-truffle font-bold" : "text-ink-muted"}`}
          >
            <v.icono size={18} />
            {v.nombre}
          </button>
        ))}
      </nav>

      <PaletaComandos abierto={paletaAbierta} cerrar={() => setPaletaAbierta(false)} irA={irConTransicion} />
    </div>
  );
}
