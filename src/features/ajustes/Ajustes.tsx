import { useState } from "react";
import { useData } from "../../stores/data";
import { Card } from "../../components/ui";

// [EN] Settings: team shifts, blocking creation, data/adapter status.

export function Ajustes() {
  const store = useData();
  const [motivo, setMotivo] = useState("");
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [inicio, setInicio] = useState("14:00");
  const [fin, setFin] = useState("15:00");
  const [guardado, setGuardado] = useState(false);

  const crear = () => {
    if (!motivo.trim()) return;
    store.crearBloqueo({ motivo, fecha, inicio, fin });
    setMotivo("");
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-5">
        <h1 className="text-3xl">Ajustes del atelier</h1>
        <p className="text-sm text-ink-muted">Equipo, bloqueos y estado de los datos</p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Equipo */}
        <Card className="p-5">
          <h2 className="mb-3 text-lg">Equipo</h2>
          <div className="flex flex-col gap-2">
            {store.trabajadores.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-sm">
                <div>
                  <p className="font-semibold">{t.nombre}</p>
                  <p className="text-xs text-ink-muted capitalize">{t.rol}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${t.activo ? "bg-sage/15 text-sage" : "bg-rose/10 text-rose"}`}>
                  {t.activo ? "Activo" : "Inactivo"}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Bloqueos */}
        <Card className="p-5">
          <h2 className="mb-3 text-lg">Nuevo bloqueo</h2>
          <div className="flex flex-col gap-2 text-sm">
            <input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Motivo (formación, almuerzo…)" className="rounded-lg border border-line bg-surface px-3 py-2" aria-label="Motivo del bloqueo" />
            <div className="flex gap-2">
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="flex-1 rounded-lg border border-line bg-surface px-3 py-2" aria-label="Fecha" />
              <input type="time" value={inicio} onChange={(e) => setInicio(e.target.value)} className="w-24 rounded-lg border border-line bg-surface px-2 py-2" aria-label="Hora inicio" />
              <input type="time" value={fin} onChange={(e) => setFin(e.target.value)} className="w-24 rounded-lg border border-line bg-surface px-2 py-2" aria-label="Hora fin" />
            </div>
            <button onClick={crear} className="rounded-lg bg-truffle px-4 py-2 font-semibold text-truffle-ink hover:opacity-90">
              {guardado ? "✓ Bloqueo creado" : "Crear bloqueo"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {store.bloqueos.map((b) => (
              <span key={b.id} className="rounded-lg bg-rose/10 px-2 py-1 text-[11px] text-rose">
                {b.motivo} · {b.fecha} {b.inicio}–{b.fin}
              </span>
            ))}
          </div>
        </Card>

        {/* Datos */}
        <Card className="p-5 md:col-span-2">
          <h2 className="mb-2 text-lg">Datos y seguridad</h2>
          <ul className="flex flex-col gap-1.5 text-sm text-ink-muted">
            <li>🔒 <strong className="text-ink">Modo demo offline</strong> — los datos viven en tu navegador (localStorage). Ninguna credencial en el código.</li>
            <li>🔌 <strong className="text-ink">Adaptador preparado</strong> — v2.1 conecta Firebase con reglas de seguridad estrictas (ver <code className="rounded bg-surface-2 px-1">firestore.rules</code> del repo) usando <code className="rounded bg-surface-2 px-1">.env.local</code>.</li>
            <li>💾 {store.citas.length} citas · {store.bloqueos.length} bloqueos persistidos localmente.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
