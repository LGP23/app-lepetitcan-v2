import { useState } from "react";
import { useData } from "../../stores/data";
import { Badge, Card } from "../../components/ui";
import { eur, presupuestar, tamanosValidos } from "../../utils/pricing";
import type { Tamano } from "../../types";

// [EN] Services: pricing matrix per size + supplements, live quote preview.

export function Servicios() {
  const store = useData();
  const [tamano, setTamano] = useState<Tamano>("Pequeño");
  const [sels, setSels] = useState<string[]>(["sp2"]);
  const servicioActivo = store.servicios.find((s) => s.activo) ?? store.servicios[0];
  const presupuesto = presupuestar(servicioActivo, tamano, store.suplementos, sels);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-5">
        <h1 className="text-3xl">Servicios & precios</h1>
        <p className="text-sm text-ink-muted">Tarifa por tamaño con suplementos — la calculadora que verá la peluquera</p>
      </header>

      {/* Selector de tamaño */}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Tamaño de mascota">
        {tamanosValidos().map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tamano === t}
            onClick={() => setTamano(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${tamano === t ? "bg-truffle text-truffle-ink" : "border border-line bg-surface hover:bg-surface-2"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Tarifa */}
        <section className="grid gap-3 md:grid-cols-2" aria-label="Lista de servicios">
          {store.servicios.map((s) => (
            <Card key={s.id} className={`p-4 ${!s.activo ? "opacity-50" : ""}`}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg">{s.nombre}</h2>
                  {s.descripcion && <p className="text-xs text-ink-muted">{s.descripcion}</p>}
                </div>
                <button
                  onClick={() => store.toggleServicio(s.id)}
                  className="rounded-lg border border-line px-2 py-1 text-[10px] uppercase tracking-wide text-ink-muted hover:bg-surface-2"
                >
                  {s.activo ? "Activo" : "Inactivo"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tamanosValidos().map((t) => {
                  const p = s.precioPorTamano[t];
                  return p != null ? (
                    <Badge key={t} className="bg-surface-2 text-ink">
                      {t}: {eur(p)} · {s.duracionPorTamano[t]}′
                    </Badge>
                  ) : (
                    <Badge key={t} className="bg-surface-2 text-ink-muted opacity-60">{t}: consultar</Badge>
                  );
                })}
              </div>
            </Card>
          ))}
        </section>

        {/* Calculadora viva */}
        <section aria-label="Calculadora de cita">
          <Card className="sticky top-4 p-5">
            <h2 className="mb-1 text-lg">Presupuesto en vivo</h2>
            <p className="mb-3 text-xs text-ink-muted">{servicioActivo.nombre} · tamaño {tamano}</p>

            <fieldset className="mb-3">
              <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Suplementos</legend>
              <div className="flex flex-col gap-1">
                {store.suplementos.filter((x) => x.activo).map((sp) => (
                  <label key={sp.id} className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-surface-2">
                    <input
                      type="checkbox"
                      checked={sels.includes(sp.id)}
                      onChange={() => setSels((v) => (v.includes(sp.id) ? v.filter((x) => x !== sp.id) : [...v, sp.id]))}
                      className="accent-[var(--coral)]"
                    />
                    {sp.nombre}
                    <span className="ml-auto text-xs text-ink-muted">+{sp.minutosFijos}′ · +{eur(sp.precioFijo)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="rounded-xl bg-surface-2 p-3">
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Duración total</span>
                <strong>{presupuesto.totalMin} min</strong>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-sm text-ink-muted">Total</span>
                {presupuesto.consultar ? (
                  <strong className="text-gold">A consultar</strong>
                ) : (
                  <strong className="font-[family-name:var(--font-display)] text-xl">{eur(presupuesto.total)}</strong>
                )}
              </div>
              <ul className="mt-2 border-t border-line pt-2 text-[11px] text-ink-muted">
                {presupuesto.lineas.map((l, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{l.concepto}</span>
                    <span>{eur(l.importe)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
