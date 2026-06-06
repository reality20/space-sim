import * as THREE from "three";

export function createGalaxyDisc(size: number, baseColor: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const count = 10000;

  const base = new THREE.Color(baseColor);

  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.6) * size;
    const angle = Math.random() * Math.PI * 2 + r * 0.25 / size;
    const scatter = (Math.random() - 0.5) * 1.8 * (r / size);

    const x = Math.cos(angle + scatter) * r;
    const y = (Math.random() - 0.5) * Math.max(0.4, size * 0.035) * Math.exp(-r / size);
    const z = Math.sin(angle + scatter) * r;

    positions.push(x, y, z);

    const t = r / size;
    const brightness = 0.55 + 0.45 * Math.random();
    const color = base.clone().multiplyScalar(brightness);
    colors.push(color.r, color.g, color.b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}
