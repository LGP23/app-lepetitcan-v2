import { useMemo, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { useData } from "../../stores/data";
import { Badge, Card, EmptyState } from "../../components/ui";
import { riesgoNoShow } from "../../utils/schedule";
// [EN] Clients: owners and their pets as an "atelier dossier" — risk radar,
// visit history and one-click WhatsApp reminder text (Chatwoot-ready).

export function Clientes() {
  const { duenos, mascotas, visitas } = useData();
  const [q, setQ] = useState("");
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const b = q.trim().toLowerCase();
    return duenos.filter(
      (d) => !b || d.nombre.toLowerCase().includes(b) ||
        mascotas.some((m) => m.duenoId === d.id && m.nombre.toLowerCase().includes(b)),
    );
  }, [duenos, mascotas, q]);

  const dueno = duenos.find((d) => d.id === (seleccion ?? filtrados[0]?.id));
  const susMascotas = mascotas.filter((m) => m.duenoId === dueno?.id);
  const textoRecordatorio = (mascotaNombre: string | undefined) =>
    `Hola ${dueno?.nombre.split(" ")[0] ?? ""}! 🐾 Recordatorio de la cita de ${mascotaNombre ?? "tu peludo"} en Le Petit Can. ¡Nos vemos pronto!`;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-5">
        <h1 className="text-3xl">Clientes</h1>
        <p className="text-sm text-ink-muted">{duenos.length} fichas · {mascotas.length} mascotas en el atelier</p>
      </header>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar por cliente o mascota…"
        className="mb-4 w-full max-w-md rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none"
        aria-label="Buscar clientes y mascotas"
      />

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <section aria-label="Lista de clientes" className="flex flex-col gap-2">
          {filtrados.length === 0 && <EmptyState titulo="Nadie por aquí" texto="Ningún cliente coincide con la búsqueda." />}
          {filtrados.map((d) => (
            <button
              key={d.id}
              onClick={() => setSeleccion(d.id)}
              className={`rounded-xl border p-3 text-left transition ${dueno?.id === d.id ? "border-truffle bg-truffle/5" : "border-line bg-surface hover:bg-surface-2"}`}
            >
              <p className="font-semibold">{d.nombre}</p>
              <p className="text-xs text-ink-muted">
                {mascotas.filter((m) => m.duenoId === d.id).map((m) => m.nombre).join(", ")} · cliente desde {d.desde.slice(0, 4)}
              </p>
            </button>
          ))}
        </section>

        {/* Ficha del atelier */}
        {dueno && (
          <section aria-label="Ficha del cliente" className="flex flex-col gap-4">
            <Card className="p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl">{dueno.nombre}</h2>
                  <p className="text-sm text-ink-muted">{dueno.ciudad ?? "—"} · desde {dueno.desde}</p>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${dueno.telefono}`} className="flex items-center gap-1 rounded-lg bg-sage/12 px-3 py-1.5 text-xs font-semibold text-sage">
                    <Phone size={13} /> {dueno.telefono}
                  </a>
                  <a href={`https://wa.me/${dueno.telefono.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg bg-gold/15 px-3 py-1.5 text-xs font-semibold text-gold">
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                </div>
              </div>
              {dueno.notas && <p className="rounded-lg bg-surface-2 p-3 text-sm">📌 {dueno.notas}</p>}
            </Card>

            {susMascotas.map((m) => {
              const historial = visitas.filter((v) => v.mascotaId === m.id);
              const riesgo = riesgoNoShow(historial);
              const ultimasCompletadas = historial
                .filter((v) => v.estado === "completada")
                .slice(-3)
                .reverse();
              return (
                <Card key={m.id} className="p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xl">{m.nombre} <span className="text-sm text-ink-muted">· {m.raza} · {m.tamano}</span></h3>
                      {m.caracter && <p className="text-sm text-ink-muted">🖤 {m.caracter}</p>}
                      {m.alergias && m.alergias.length > 0 && (
                        <p className="mt-1 text-xs font-semibold text-rose">⚠️ Alergias: {m.alergias.join(", ")}</p>
                      )}
                    </div>
                    <Badge className={riesgo >= 50 ? "bg-rose/15 text-rose" : riesgo >= 25 ? "bg-gold/20 text-gold" : "bg-sage/15 text-sage"}>
                      riesgo no-show {riesgo}%
                    </Badge>
                  </div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Recordatorio listo para enviar</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 overflow-x-auto whitespace-nowrap rounded-lg bg-surface-2 px-3 py-2 text-xs">{textoRecordatorio(m.nombre)}</code>
                    <button
                      onClick={() => navigator.clipboard?.writeText(textoRecordatorio(m.nombre))}
                      className="rounded-lg bg-truffle px-3 py-2 text-xs font-semibold text-truffle-ink hover:opacity-90"
                    >
                      Copiar
                    </button>
                  </div>

                  {ultimasCompletadas.length > 0 && (
                    <div className="mt-3 border-t border-line pt-3">
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Últimas visitas</p>
                      <ul className="flex flex-col gap-1 text-xs">
                        {ultimasCompletadas.map((v) => (
                          <li key={v.id} className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-surface-2">
                            <span>
                              <strong>{v.fecha}</strong> · {v.servicioNombre}
                              {v.trabajadorNombre && <span className="text-ink-muted"> · {v.trabajadorNombre}</span>}
                            </span>
                            <span className="font-semibold">{v.importe} €</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
