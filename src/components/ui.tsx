import type { EstadoCita } from "../types";
import type { CSSProperties, ReactNode } from "react";

// [EN] Shared UI primitives. Small, typed, no external UI kit — tokens do the work.

export const claseEstadoCita = (estado: EstadoCita): string => {
  const map: Record<EstadoCita, string> = {
    "programada": "bg-sky/15 text-sky",
    "confirmada": "bg-sage/15 text-sage",
    "en-curso": "bg-coral/15 text-coral",
    "completada": "bg-truffle/15 text-truffle",
    "pendiente-confirmar": "bg-gold/20 text-gold",
    "cancelada": "bg-rose/15 text-rose",
    "ausente": "bg-rose/25 text-rose",
  };
  return map[estado];
};

export const textoEstadoCita: Record<EstadoCita, string> = {
  "programada": "Programada",
  "confirmada": "Confirmada",
  "en-curso": "En curso",
  "completada": "Completada",
  "pendiente-confirmar": "Pendiente de confirmar",
  "cancelada": "Cancelada",
  "ausente": "Ausente",
};

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}

export function Card({
  children,
  className = "",
  "data-anim": dataAnim,
  style,
}: {
  children: ReactNode;
  className?: string;
  "data-anim"?: boolean | string;
  style?: CSSProperties;
}) {
  return (
    <div
      data-anim={dataAnim}
      className={`relative rounded-[var(--radius)] border border-line bg-surface ${className}`}
      style={{ boxShadow: "var(--shadow)", ...style }}
    >
      {children}
    </div>
  );
}

/** Sparkline SVG propia: cero dependencias de gráficos. [EN] Dependency-free sparkline. */
export function Sparkline({ datos, color = "var(--sage)", alto = 34 }: { datos: number[]; color?: string; alto?: number }) {
  if (datos.length < 2) return <div style={{ height: alto }} />;
  const max = Math.max(...datos), min = Math.min(...datos);
  const span = max - min || 1;
  const w = 120;
  const pts = datos.map((v, i) => `${(i / (datos.length - 1)) * w},${alto - ((v - min) / span) * (alto - 4) - 2}`);
  const area = `M0,${alto} L${pts.join(" L")} L${w},${alto} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${alto}`} width={w} height={alto} aria-hidden="true">
      <path d={area} fill={color} opacity="0.12" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EmptyState({ titulo, texto, accion }: { titulo: string; texto: string; accion?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-14 text-center">
      <svg width="72" height="54" viewBox="0 0 72 54" aria-hidden="true" className="opacity-40">
        <ellipse cx="36" cy="44" rx="26" ry="6" fill="var(--line)" />
        <path d="M20 38 C14 30 18 18 30 16 C34 8 48 8 52 16 C62 18 64 30 58 38 Z" fill="var(--surface-2)" stroke="var(--line)" />
        <circle cx="28" cy="26" r="2.4" fill="var(--ink-muted)" />
        <circle cx="44" cy="26" r="2.4" fill="var(--ink-muted)" />
        <path d="M33 32 Q36 35 39 32" stroke="var(--ink-muted)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      <p className="font-[family-name:var(--font-display)] text-lg">{titulo}</p>
      <p className="max-w-xs text-sm text-ink-muted">{texto}</p>
      {accion}
    </div>
  );
}
