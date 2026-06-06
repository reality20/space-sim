import * as THREE from "three";

export function createOrbitCurve(
  semiMajor: number,
  e: number,
  incl: number,
  omega: number,
  w: number,
  segments = 320,
): THREE.BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const nu = (i / segments) * Math.PI * 2;
    const denom = 1 + e * Math.cos(nu);
    const r = semiMajor * (1 - e * e) / (denom === 0 ? 1e-9 : denom);
    const cosO = Math.cos(omega);
    const sinO = Math.sin(omega);
    const cosW = Math.cos(w);
    const sinW = Math.sin(w);
    const cosNu = Math.cos(nu);
    const sinNu = Math.sin(nu);
    const cosI = Math.cos(incl);
    const sinI = Math.sin(incl);

    const x = r * (cosO * cosW * cosNu - sinO * sinW * cosNu - cosO * sinW * sinNu * cosI - sinO * cosW * sinNu * cosI);
    const y = r * (sinO * cosW * cosNu + cosO * sinW * cosNu - sinO * sinW * sinNu * cosI + cosO * cosW * sinNu * cosI);
    const z = r * (sinW * sinNu * sinI + cosW * cosNu * sinI);

    positions.push(x, y, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}
