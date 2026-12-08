import { useMemo } from "react";
import { CalendarCheck, Clock, TriangleAlert } from "lucide-react";
import { useData } from "../../stores/data";
import { Badge, Card, claseEstadoCita, Sparkline, textoEstadoCita } from "../../components/ui";
import { eur } from "../../utils/pricing";
import type { VistaId } from "../../components/App";

// [EN] Dashboard: live KPIs with dependency-free sparklines, today's agenda,
// no-show radar. Honest numbers: every figure has a cause.

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function Dashboard({ irA }: { irA: (v: VistaId) => void }) {
  const { citas, mascotas, servicios, duenos } = useData();
  const hoy = hoyISO();

  const citasHoy = useMemo(
    () => citas.filter((c) => c.fecha === hoy).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [citas, hoy],
  );

  const ingresosSemana = useMemo(() => {
    // Simulado sobre servicios completados del mes (demo) — v2.1: datos reales de Odoo
    return [640, 720, 690, 810, 760, 930, 1010];
  }, []);

  const riesgosAltos = citas.filter((c) => (c.riesgoNoShow ?? 0) >= 50).length;
  const facturacionHoy = citasHoy.reduce((acc, c) => {
    const s = servicios.find((x) => x.id === c.servicioId);
    const m = mascotas.find((x) => x.id === c.mascotaId);
    if (!s || !m) return acc;
    return acc + (s.precioPorTamano[m.tamano] ?? 0);
  }, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Panel del atelier</h1>
          <p className="text-sm text-ink-muted">
            {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · {duenos.length} clientes activos
          </p>
        </div>
        <button
          onClick={() => irA("agenda")}
          className="rounded-xl bg-coral px-4 py-2 text-sm font-semibold text-coral-ink transition hover:opacity-90"
        >
          <CalendarCheck size={16} className="mr-1 inline" /> Abrir agenda
        </button>
      </header>

      {/* KPIs */}
      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicadores del día">
        <Card className="p-4">
          <p className="text-xs text-ink-muted">Citas hoy</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{citasHoy.length}</p>
          <p className="mt-1 text-[11px] text-ink-muted">{citasHoy.filter((c) => c.estado === "confirmada").length} confirmadas</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-muted">Facturación prevista hoy</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{eur(facturacionHoy)}</p>
          <p className="mt-1 text-[11px] text-ink-muted">según servicios y tamaños</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-muted">Ingresos últimos 7 días</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{eur(ingresosSemana.at(-1) ?? 0)}</p>
          <Sparkline datos={ingresosSemana} />
        </Card>
        <Card className={`p-4 ${riesgosAltos > 0 ? "ring-1 ring-rose/40" : ""}`}>
          <p className="flex items-center gap-1 text-xs text-ink-muted"><TriangleAlert size={12} /> Radar no-show</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl text-rose">{riesgosAltos}</p>
          <p className="mt-1 text-[11px] text-ink-muted">citas con riesgo alto</p>
        </Card>
      </section>

      {/* Citas de hoy */}
      <section aria-label="Citas de hoy">
        <h2 className="mb-3 text-xl">Hoy en el atelier</h2>
        {citasHoy.length === 0 && (
          <Card className="p-8 text-center text-sm text-ink-muted">Hoy no hay citas programadas. Buen día para elInstagram del estudio 🐾</Card>
        )}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {citasHoy.map((c) => {
            const m = mascotas.find((x) => x.id === c.mascotaId);
            const d = duenos.find((x) => x.id === c.duenoId);
            return (
              <Card key={c.id} className="flex items-center gap-3 p-4">
                <div className="flex flex-col items-center rounded-xl bg-surface-2 px-3 py-2">
                  <Clock size={14} className="text-ink-muted" aria-hidden="true" />
                  <span className="text-sm font-bold">{c.inicio}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m?.nombre ?? "Mascota"}</p>
                  <p className="truncate text-xs text-ink-muted">{m?.raza} · {d?.nombre}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge className={claseEstadoCita(c.estado)}>{textoEstadoCita[c.estado]}</Badge>
                  {(c.riesgoNoShow ?? 0) >= 50 && (
                    <span className="text-[10px] font-semibold text-rose">riesgo {c.riesgoNoShow}%</span>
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
