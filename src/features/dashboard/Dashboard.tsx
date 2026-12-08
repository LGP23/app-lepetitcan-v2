import { useEffect, useMemo, useRef } from "react";
import { CalendarCheck, Sparkles, TriangleAlert } from "lucide-react";
import { useData } from "../../stores/data";
import { Badge, Card, claseEstadoCita, Sparkline, textoEstadoCita } from "../../components/ui";
import { eur } from "../../utils/pricing";
import { nivelRiesgo, riesgoNoShow } from "../../utils/schedule";
import { Objeto3D } from "../../components/Objeto3D";
import { entrada, pulso } from "../../components/motion";
import type { VistaId } from "../../components/App";

// [EN] Dashboard: every number computed from the store (30-day demo history),
// GSAP entrance choreography, 3D hero object, pulsing no-show radar.

const DIAS = 7;

export function Dashboard({ irA }: { irA: (v: VistaId) => void }) {
  const { citas, mascotas, servicios, duenos, visitas } = useData();
  const contenedor = useRef<HTMLDivElement>(null);
  const anillo = useRef<HTMLDivElement>(null);
  const hoy = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    entrada(contenedor.current);
    pulso(anillo.current);
    return () => {
      // GSAP limpia sus propios tweens al desmontar vía clearProps en entrada
    };
  }, []);

  // KPIs 100% calculados del store
  const citasHoy = useMemo(
    () => citas.filter((c) => c.fecha === hoy).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [citas, hoy],
  );

  const facturacionHoy = useMemo(() => {
    return citasHoy.reduce((acc, c) => {
      const s = servicios.find((x) => x.id === c.servicioId);
      const m = mascotas.find((x) => x.id === c.mascotaId);
      if (!s || !m) return acc;
      return acc + (s.precioPorTamano[m.tamano] ?? 0);
    }, 0);
  }, [citasHoy, servicios, mascotas]);

  const serieIngresos = useMemo(() => {
    // Ingresos de los últimos 7 días completados (visitas con importe)
    const dias: number[] = [];
    for (let d = DIAS - 1; d >= 0; d--) {
      const f = new Date();
      f.setDate(f.getDate() - d);
      const iso = f.toISOString().slice(0, 10);
      dias.push(
        visitas
          .filter((v) => v.fecha === iso && v.estado === "completada")
          .reduce((acc, v) => acc + v.importe, 0),
      );
    }
    return dias;
  }, [visitas]);

  const ingresosUltimos7 = serieIngresos.reduce((a, b) => a + b, 0);

  const riesgosAltos = useMemo(() => {
    // Radar en vivo: riesgo de cada mascota con historial, proyectado sobre citas
    const porMascota = new Map<string, number>();
    for (const m of mascotas) {
      const historial = visitas.filter((v) => v.mascotaId === m.id);
      porMascota.set(m.id, riesgoNoShow(historial));
    }
    return citasHoy.filter((c) => (porMascota.get(c.mascotaId) ?? 35) >= 50);
  }, [citasHoy, mascotas, visitas]);

  const clientesInactivos = useMemo(() => {
    // Clientes sin visita en más de 45 días (sugerencia de recontacto)
    const activos = new Set<string>();
    for (const v of visitas.filter((v) => (Date.now() - new Date(`${v.fecha}T12:00:00`).getTime()) < 45 * 864e5)) {
      const m = mascotas.find((x) => x.id === v.mascotaId);
      if (m) activos.add(m.duenoId);
    }
    return duenos.filter((d) => !activos.has(d.id)).length;
  }, [visitas, mascotas, duenos]);

  return (
    <div ref={contenedor} className="mx-auto max-w-6xl">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4" data-anim>
        <div className="flex items-center gap-5">
          <div className="hidden sm:block rounded-2xl bg-surface-2/60 backdrop-blur-sm overflow-hidden">
            <Objeto3D oscuro={document.documentElement.classList.contains("dark")} altura={150} />
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
              <Sparkles size={12} /> Atelier del día
            </p>
            <h1 className="text-4xl">Buen día, Iliana</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}
              {" · "}{citasHoy.length} citas · {duenos.length} clientes activos
            </p>
          </div>
        </div>
        <button
          onClick={() => irA("agenda")}
          className="rounded-xl bg-coral px-5 py-2.5 text-sm font-semibold text-coral-ink transition hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0"
        >
          <CalendarCheck size={16} className="mr-1 inline" /> Abrir agenda
        </button>
      </header>

      {/* KPIs */}
      <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicadores del día">
        <Card className="p-4" data-anim>
          <p className="text-xs font-medium text-ink-muted">Citas hoy</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{citasHoy.length}</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {citasHoy.filter((c) => c.estado === "confirmada").length} confirmadas · {" "}
            {citasHoy.filter((c) => c.estado === "pendiente-confirmar").length} pendientes
          </p>
        </Card>
        <Card className="p-4" data-anim>
          <p className="text-xs font-medium text-ink-muted">Facturación prevista hoy</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{eur(facturacionHoy)}</p>
          <p className="mt-1 text-[11px] text-ink-muted">según servicios y tamaños de las {citasHoy.length} citas</p>
        </Card>
        <Card className="p-4" data-anim>
          <p className="text-xs font-medium text-ink-muted">Ingresos últimos 7 días</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{eur(ingresosUltimos7)}</p>
          <Sparkline datos={serieIngresos} />
        </Card>
        <Card className="p-4" data-anim>
          <div ref={anillo} className="absolute right-3 top-3 h-2 w-2 rounded-full bg-rose" />
          <p className="flex items-center gap-1 text-xs font-medium text-ink-muted">
            <TriangleAlert size={12} /> Radar no-show
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl text-rose">{riesgosAltos.length}</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {riesgosAltos.length === 0 ? "todo bajo control" : "citas de hoy con riesgo alto"}
          </p>
          <p className="text-[11px] text-ink-muted">{clientesInactivos} clientes sin venir hace +45 días</p>
        </Card>
      </section>

      {/* Citas de hoy */}
      <section aria-label="Citas de hoy" data-anim>
        <h2 className="mb-3 text-xl">Hoy en el atelier</h2>
        {citasHoy.length === 0 && (
          <Card className="p-8 text-center text-sm text-ink-muted">
            Hoy no hay citas programadas. Buen día para publicar el Instagram del estudio 🐾
          </Card>
        )}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {citasHoy.map((c) => {
            const m = mascotas.find((x) => x.id === c.mascotaId);
            const d = duenos.find((x) => x.id === c.duenoId);
            const riesgo = riesgoNoShow(visitas.filter((v) => v.mascotaId === c.mascotaId));
            return (
              <Card key={c.id} className="group flex items-center gap-3 p-4 transition-transform hover:-translate-y-1">
                <div className="flex flex-col items-center rounded-xl bg-surface-2 px-3 py-2">
                  <span className="text-sm font-bold">{c.inicio}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m?.nombre ?? "Mascota"}</p>
                  <p className="truncate text-xs text-ink-muted">{m?.raza} · {d?.nombre}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge className={claseEstadoCita(c.estado)}>{textoEstadoCita[c.estado]}</Badge>
                  {nivelRiesgo(riesgo) !== "bajo" && (
                    <span className={`text-[10px] font-semibold ${nivelRiesgo(riesgo) === "alto" ? "text-rose" : "text-gold"}`}>
                      riesgo {riesgo}%
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
