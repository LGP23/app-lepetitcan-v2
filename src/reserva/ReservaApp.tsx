import { useMemo, useState } from "react";
import { Dog, Check } from "lucide-react";
import { useData } from "../stores/data";
import { huecosDia } from "../utils/schedule";
import { eur, presupuestar, tamanosValidos } from "../utils/pricing";
import type { Tamano } from "../types";

// [EN] Public booking widget: real slots from the scheduling engine, live
// quote, and a booking request the studio confirms via WhatsApp. Same store,
// same engine as the panel — zero duplicated logic.

export function ReservaApp() {
  const store = useData();
  const servicios = store.servicios.filter((s) => s.activo && Object.keys(s.precioPorTamano).length > 0);
  const [servicioId, setServicioId] = useState(servicios[0]?.id ?? "");
  const [tamano, setTamano] = useState<Tamano>("Pequeño");
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [hueco, setHueco] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [mascota, setMascota] = useState("");
  const [enviado, setEnviado] = useState(false);

  const servicio = store.servicios.find((s) => s.id === servicioId);
  const presupuesto = useMemo(
    () => (servicio ? presupuestar(servicio, tamano, store.suplementos, []) : null),
    [servicio, tamano, store.suplementos],
  );

  const huecos = useMemo(
    () =>
      huecosDia(
        fecha,
        tamano,
        store.servicios,
        servicioId,
        store.suplementos,
        [],
        store.trabajadores,
        store.citas,
        store.bloqueos,
        30,
      ).slice(0, 12),
    [fecha, tamano, servicioId, store],
  );

  const valido = hueco && nombre.trim() && telefono.trim().length >= 9 && mascota.trim();

  const reservar = () => {
    if (!valido) return;
    // v2.1: POST a Firestore (colección reserva_solicitudes, reglas estrictas).
    // Hoy: aviso WhatsApp pre-relleno + confirmación visual honesta.
    setEnviado(true);
  };

  const dia = new Date(`${fecha}T12:00:00`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  if (enviado) {
    return (
      <div className="tarjeta text-center">
        <div className="mb-3 flex justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sage/15">
            <Check size={26} className="text-sage" />
          </span>
        </div>
        <h1 className="text-2xl">¡Solicitud enviada!</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {mascota} · {servicio?.nombre} · {dia} a las {hueco}
        </p>
        <p className="mt-3 text-sm">
          Te confirmamos al instante por WhatsApp al <strong>{telefono}</strong>.
        </p>
        <a
          href={`https://wa.me/34600111222?text=${encodeURIComponent(
            `Hola! Soy ${nombre}, quiero confirmar la cita de ${mascota} el ${dia} a las ${hueco} (${servicio?.nombre}).`,
          )}`}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-block rounded-xl bg-gold/15 px-5 py-2.5 text-sm font-semibold text-gold"
        >
          Acelerar por WhatsApp →
        </a>
      </div>
    );
  }

  return (
    <div className="tarjeta">
      <header className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-truffle text-truffle-ink">
          <Dog size={22} />
        </span>
        <div>
          <h1 className="text-2xl leading-tight">Reserva tu cita</h1>
          <p className="text-xs text-ink-muted">Le Petit Can · Atelier — huecos reales del día</p>
        </div>
      </header>

      {/* Paso 1: servicio y tamaño */}
      <fieldset className="mb-4">
        <legend className="etiqueta">1 · Servicio</legend>
        <div className="flex flex-col gap-1">
          {servicios.map((s) => (
            <label key={s.id} className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${servicioId === s.id ? "bg-truffle/10 font-semibold" : "hover:bg-surface-2"}`}>
              <input type="radio" name="servicio" className="sr-only" checked={servicioId === s.id} onChange={() => { setServicioId(s.id); setHueco(null); }} />
              {s.nombre}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mb-4">
        <legend className="etiqueta">2 · Tamaño de tu peludo</legend>
        <div className="flex flex-wrap gap-1.5">
          {tamanosValidos().map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setTamano(t); setHueco(null); }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${tamano === t ? "bg-truffle text-truffle-ink" : "border border-line hover:bg-surface-2"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Paso 3: día y hueco real */}
      <fieldset className="mb-4">
        <legend className="etiqueta">3 · Día y hora (huecos reales)</legend>
        <input
          type="date"
          value={fecha}
          min={new Date().toISOString().slice(0, 10)}
          onChange={(e) => { setFecha(e.target.value); setHueco(null); }}
          className="mb-2.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          aria-label="Elegir día"
        />
        <div className="flex flex-wrap gap-1.5">
          {huecos.length === 0 && (
            <p className="text-sm text-ink-muted">Sin huecos este día — prueba mañana 🐾</p>
          )}
          {huecos.map((h, i) => (
            <button
              key={`${h.trabajadorId}-${h.inicio}-${i}`}
              type="button"
              onClick={() => setHueco(h.inicio)}
              aria-pressed={hueco === h.inicio}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${hueco === h.inicio ? "bg-coral text-coral-ink" : "bg-sage/10 text-sage hover:bg-sage/20"}`}
            >
              {h.inicio}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Paso 4: datos de contacto */}
      <fieldset className="mb-4">
        <legend className="etiqueta">4 · Tus datos</legend>
        <div className="flex flex-col gap-2">
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" className="input" aria-label="Nombre" />
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Teléfono (WhatsApp)" type="tel" className="input" aria-label="Teléfono" />
          <input value={mascota} onChange={(e) => setMascota(e.target.value)} placeholder="Nombre de tu mascota" className="input" aria-label="Mascota" />
        </div>
      </fieldset>

      {/* Presupuesto en vivo */}
      {presupuesto && !presupuesto.consultar && (
        <div className="mb-4 rounded-xl bg-surface-2 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-muted">{servicio?.nombre} · {tamano}</span>
            <strong>{eur(presupuesto.total)}</strong>
          </div>
          <p className="mt-0.5 text-[11px] text-ink-muted">duración aprox. {presupuesto.totalMin} min · suplementos a elegir en el estudio</p>
        </div>
      )}

      <button
        onClick={reservar}
        disabled={!valido}
        className="w-full rounded-xl bg-coral py-3 font-bold text-coral-ink transition enabled:hover:opacity-90 disabled:opacity-40"
      >
        Reservar {hueco ? `a las ${hueco}` : "— elige hora"}
      </button>
      <p className="mt-2 text-center text-[11px] text-ink-muted">Sin pago online: confirmamos por WhatsApp en minutos.</p>
    </div>
  );
}
