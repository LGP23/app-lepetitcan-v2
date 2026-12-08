import gsap from "gsap";

// [EN] Motion system helpers: one entrance choreography language, reduced-motion aware.

export const respetaMovimientoReducido = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** Entorno sin animaciones (headless, capturas, E2E): estado final directo. [EN] Headless detection. */
export const esHeadless = (): boolean =>
  typeof navigator !== "undefined" && /HeadlessChrome|Playwright|puppeteer/i.test(navigator.userAgent);

/** ¿Animar? Reduced-motion y headless reciben el estado final sin bucle. */
export const animar = (): boolean => !respetaMovimientoReducido() && !esHeadless();

/** Entrada escalonada de los bloques marcados con [data-anim]. [EN] Staggered entrance. */
export function entrada(raiz: HTMLElement | null, retraso = 0): void {
  if (!raiz) return;
  const targets = raiz.querySelectorAll("[data-anim]");
  if (targets.length === 0) return;
  if (!animar()) {
    gsap.set(targets, { clearProps: "all" });
    return;
  }
  gsap.from(targets, {
    y: 22,
    autoAlpha: 0,
    duration: 0.7,
    ease: "power3.out",
    stagger: 0.07,
    delay: retraso,
    clearProps: "transform,opacity",
  });
}

/** Latido suave para el anillo del radar (no-compite con hover). [EN] Gentle radar pulse. */
export function pulso(el: HTMLElement | null): void {
  if (!el || !animar()) return;
  gsap.to(el, { scale: 1.05, opacity: 0.85, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
}

export { gsap };
