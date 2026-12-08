import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";import { useData } from "../../stores/data";
import { Badge, Card, claseEstadoCita, textoEstadoCita } from "../../components/ui";
import { huecosDia, nivelRiesgo } from "../../utils/schedule";
import type { EstadoCita } from "../../types";

// [EN] Agenda: day board with real computed slots (engine in utils/schedule),
// one-click confirm/cancel, and the no-show radar on the spot.

export function Agenda() {
  const store = useData();
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const fechaBase = useMemo(() => new Date(`${fecha}T12:00:00`), [fecha]);

  const citasDia = useMemo(
    () => store.citas.filter((c) => c.fecha === fecha).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [store.citas, fecha],
  );

  const huecos = useMemo(
    () =>
      huecosDia(
        fecha,
        "Pequeño",
        store.servicios,
        store.servicios.find((s) => s.activo)?.id ?? "",
        store.suplementos,
        [],
        store.trabajadores,
        store.citas,
        store.bloqueos,
      ).slice(0, 10),
    [fecha, store],
  );

  const desplazarDia = (d: number) => {
    const f = new Date(fechaBase);
    f.setDate(f.getDate() + d);
    setFecha(f.toISOString().slice(0, 10));
  };

  const etiqueta = fechaBase.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl capitalize">{etiqueta}</h1>
          <p className="text-sm text-ink-muted">
            {citasDia.length} citas · {store.bloqueos.filter((b) => b.fecha === fecha).length} bloqueos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => desplazarDia(-1)} aria-label="Día anterior" className="rounded-lg border border-line px-3 py-2 text-sm hover:bg-surface-2">←</button>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
            aria-label="Elegir fecha"
          />
          <button onClick={() => desplazarDia(1)} aria-label="Día siguiente" className="rounded-lg border border-line px-3 py-2 text-sm hover:bg-surface-2">→</button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        {/* Tablero de citas */}
        <section aria-label="Citas del día" className="flex flex-col gap-3">
          {citasDia.length === 0 && (
            <Card className="p-8 text-center text-sm text-ink-muted">Sin citas este día. Los huecos libres están a la derecha →</Card>
          )}
          {citasDia.map((c) => {
            const m = store.mascotas.find((x) => x.id === c.mascotaId);
            const d = store.duenos.find((x) => x.id === c.duenoId);
            const t = store.trabajadores.find((x) => x.id === c.trabajadorId);
            const riesgo = c.riesgoNoShow ?? 0;
            const nivel = nivelRiesgo(riesgo);
            return (
              <Card key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                <span className="font-[family-name:var(--font-display)] text-xl">{c.inicio}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {m?.nombre} <span className="text-ink-muted">· {m?.raza}</span>
                  </p>
                  <p className="text-xs text-ink-muted">
                    {d?.nombre} · {t?.nombre} · {store.servicios.find((s) => s.id === c.servicioId)?.nombre}
                  </p>
                  {nivel !== "bajo" && (
                    <p className={`text-[10px] font-bold uppercase ${nivel === "alto" ? "text-rose" : "text-gold"}`}>
                      radar no-show: {riesgo}%
                    </p>
                  )}
                </div>
                <Badge className={claseEstadoCita(c.estado)}>{textoEstadoCita[c.estado]}</Badge>
                <div className="flex gap-1">
                  <button
                    onClick={() => store.cambiarEstado(c.id, "confirmada")}
                    aria-label={`Confirmar cita de ${m?.nombre}`}
                    className="rounded-lg bg-sage/15 p-2 text-sage hover:bg-sage/25"
                  >
                    <Check size={15} />
                  </button>
                  <button
                    onClick={() => store.cambiarEstado(c.id, "cancelada")}
                    aria-label={`Cancelar cita de ${m?.nombre}`}
                    className="rounded-lg bg-rose/10 p-2 text-rose hover:bg-rose/20"
                  >
                    <X size={15} />
                  </button>
                </div>
              </Card>
            );
          })}
        </section>

        {/* Huecos libres calculados */}
        <section aria-label="Huecos libres">
          <Card className="p-4">
            <h2 className="mb-1 text-lg">Huecos libres</h2>
            <p className="mb-3 text-[11px] text-ink-muted">
              calculados con duración real, buffers, suplementos y bloqueos
            </p>
            <div className="flex flex-wrap gap-1.5">
              {huecos.length === 0 && <p className="text-sm text-ink-muted">Sin huecos este día.</p>}
              {huecos.map((h, i) => (
                <span key={`${h.trabajadorId}-${h.inicio}-${i}`} className="rounded-lg bg-sage/12 px-2.5 py-1 text-xs font-semibold text-sage">
                  {h.inicio}–{h.fin}
                </span>
              ))}
            </div>
          </Card>
          <Card className="mt-3 p-4">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">Estados</h2>
            <div className="flex flex-wrap gap-1.5">
              {(["programada", "confirmada", "en-curso", "completada", "pendiente-confirmar", "cancelada"] as EstadoCita[]).map((e) => (
                <Badge key={e} className={claseEstadoCita(e)}>{textoEstadoCita[e]}</Badge>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
