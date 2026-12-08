import { useEffect, useRef } from "react";
import * as THREE from "three";
import { animar } from "./motion";

// [EN] The atelier's 3D hero: a low-poly grooming bone with PBR truffle
// material, floating with subtle rotation and pointer parallax. Teardown-safe.

export function Objeto3D({ oscuro, altura = 220 }: { oscuro: boolean; altura?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const grupoRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = oscuro ? 1.15 : 1.0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.2, 5);

    // Hueso low-poly: eje + dos pares de bolas facetadas
    const grupo = new THREE.Group();
    grupoRef.current = grupo;
    const material = new THREE.MeshStandardMaterial({
      color: oscuro ? 0xd9b8a3 : 0x6e4f3d,
      roughness: 0.35,
      metalness: 0.12,
      flatShading: true,
    });
    const acento = new THREE.MeshStandardMaterial({
      color: oscuro ? 0xf09b7c : 0xe07856,
      roughness: 0.28,
      metalness: 0.1,
      flatShading: true,
    });

    const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 10), material);
    eje.rotation.z = Math.PI / 2;
    grupo.add(eje);

    for (const lado of [-1, 1]) {
      for (const dy of [0.3, -0.3]) {
        const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), lado === 1 ? material : acento);
        bola.position.set(lado * 1.05, dy, 0);
        grupo.add(bola);
      }
    }

    scene.add(grupo);

    // Luz: direccional cálida + relleno hemisférico
    const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
    key.position.set(2.5, 3, 2);
    scene.add(key);
    const contra = new THREE.DirectionalLight(0xffe4d0, 0.8);
    contra.position.set(-3, -1, -2);
    scene.add(contra);
    scene.add(new THREE.HemisphereLight(0xfdf6ec, 0x3a2c20, 1.1));

    // Parallax del puntero (amortiguado)
    const objetivo = { x: 0, y: 0 };
    const actual = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      objetivo.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      objetivo.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);

    const ajustar = () => {
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || altura;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    ajustar();
    window.addEventListener("resize", ajustar);

    let raf = 0;
    let t = 0;
    const bucle = () => {
      t += 0.016;
      actual.x += (objetivo.x - actual.x) * 0.05;
      actual.y += (objetivo.y - actual.y) * 0.05;
      grupo.rotation.y = 0.55 + actual.x * 0.5 + Math.sin(t * 0.4) * 0.08;
      grupo.rotation.x = -0.12 + actual.y * 0.25 + Math.cos(t * 0.5) * 0.05;
      grupo.position.y = Math.sin(t * 0.8) * 0.12;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animar);
    };

    if (!animar()) {
      grupo.rotation.y = 0.55;
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(bucle);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", ajustar);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [oscuro, altura]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ width: "100%", height: altura, display: "block" }}
    />
  );
}
