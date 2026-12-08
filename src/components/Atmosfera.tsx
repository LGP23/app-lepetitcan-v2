import { useEffect, useRef } from "react";
import { animar } from "./motion";

// [EN] Living atmosphere: slow drifting vertical light folds on canvas, tinted
// with the brand palette. Two distinct scenes: warm truffle/coral embers on
// dark, airy sage/gold light on light theme. Cheap: one canvas, ~20 bands.

interface Pliego {
  x: number;
  ancho: number;
  velocidad: number;
  fase: number;
  opacidad: number;
}

function escena(oscuro: boolean, color: string): { base: string; tintes: string[]; foco: string } {
  return oscuro
    ? { base: "#161310", tintes: ["#6E4F3D", "#E07856", "#D9A441"], foco: color }
    : { base: "#FAF7F2", tintes: ["#4A7A5A", "#D9A441", "#6E4F3D"], foco: color };
}

export function Atmosfera({ oscuro }: { oscuro: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paleta = escena(oscuro, oscuro ? "#F09B7C" : "#D9A441");
    let raf = 0;
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const ajustar = () => {
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    ajustar();
    window.addEventListener("resize", ajustar);

    const rgb = (hex: string): [number, number, number] => [
      parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16),
    ];

    const generarPliegos = (): Pliego[] =>
      Array.from({ length: 22 }, (_, i) => ({
        x: Math.random(),
        ancho: 0.04 + Math.random() * 0.1,
        velocidad: 0.03 + Math.random() * 0.06,
        fase: Math.random() * Math.PI * 2,
        opacidad: (i < 3 ? 0.055 : 0.018 + Math.random() * 0.022) * (oscuro ? 1 : 0.75),
      }));

    let pliegos = generarPliegos();
    const tintes = paleta.tintes.map(rgb);

    const dibujar = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = oscuro ? "screen" : "multiply";
      t += 0.0035;

      for (const p of pliegos) {
        const [r, g, b] = tintes[Math.floor(p.fase * 3) % tintes.length];
        const cx = (p.x + Math.sin(t * p.velocidad * 8 + p.fase) * 0.05) * w;
        const grd = ctx.createLinearGradient(0, 0, 0, h);
        grd.addColorStop(0, `rgba(${r},${g},${b},0)`);
        grd.addColorStop(0.7, `rgba(${r},${g},${b},${p.opacidad * 0.5})`);
        grd.addColorStop(1, `rgba(${r},${g},${b},${p.opacidad})`);
        const ancho = p.ancho * w * 0.7;
        const x = cx - ancho / 2;
        ctx.fillStyle = grd;
        ctx.fillRect(x, 0, ancho, h);
      }

      // Foco luminoso inferior derecho
      const [fr, fg, fb] = rgb(paleta.foco);
      const foco = ctx.createRadialGradient(w * 0.85, h * 0.95, 0, w * 0.85, h * 0.95, w * 0.5);
      foco.addColorStop(0, `rgba(${fr},${fg},${fb},${oscuro ? 0.07 : 0.05})`);
      foco.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = foco;
      ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(dibujar);
    };

    if (!animar()) {
      t = 1.2; // fotograma estático evocador, sin bucle
      dibujar();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(dibujar);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", ajustar);
    };
  }, [oscuro]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="fixed inset-0 -z-10 h-full w-full"
      style={{ background: oscuro ? "#161310" : "#FAF7F2" }}
    />
  );
}
