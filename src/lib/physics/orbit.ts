import * as THREE from "three";
import { G, DEG2RAD, SOLAR_MASS, C, YEAR_SECS } from "./units";

export function solveKepler(M: number, e: number, tol = 1e-10): number {
  let E = M;
  for (let i = 0; i < 30; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

export function orbitalVelocity(
  a: number,
  e: number,
  iDeg: number,
  omegaDeg: number,
  wDeg: number,
  M0Deg: number,
  meanMotion: number,
  t: number,
  parentMass: number,
): { pos: THREE.Vector3; vel: THREE.Vector3 } {
  const i = iDeg * DEG2RAD;
  const omega = omegaDeg * DEG2RAD;
  const w = wDeg * DEG2RAD;
  const M0 = M0Deg * DEG2RAD;

  const M = M0 + meanMotion * t;
  const E = solveKepler(M, e, 1e-10);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const nu = Math.atan2(Math.sqrt(1 - e * e) * sinE, cosE - e);
  const r = a * (1 - e * cosE);

  const cosO = Math.cos(omega);
  const sinO = Math.sin(omega);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosNu = Math.cos(nu);
  const sinNu = Math.sin(nu);
  const cosI = Math.cos(i);
  const sinI = Math.sin(i);

  const x = r * (cosO * cosW * cosNu - sinO * sinW * cosNu - cosO * sinW * sinNu * cosI - sinO * cosW * sinNu * cosI);
  const y = r * (sinO * cosW * cosNu + cosO * sinW * cosNu - sinO * sinW * sinNu * cosI + cosO * cosW * sinNu * cosI);
  const z = r * (sinW * sinNu * sinI + cosW * cosNu * sinI);

  const mu = G * parentMass;
  const p = a * (1 - e * e);
  const sqrtMuOverP = Math.sqrt(mu / p);
  const vx = sqrtMuOverP * (-sinNu);
  const vy = sqrtMuOverP * (e + cosNu);
  const vxRot = vx * (cosO * cosW - sinO * sinW * cosI) - vy * (cosO * sinW + sinO * cosW * cosI);
  const vyRot = vx * (sinO * cosW + cosO * sinW * cosI) + vy * (-sinO * sinW + cosO * cosW * cosI);
  const vzRot = vx * (sinW * sinI) + vy * (cosW * sinI);

  return {
    pos: new THREE.Vector3(x, y, z),
    vel: new THREE.Vector3(vxRot, vyRot, vzRot),
  };
}

export function nBodyAcceleration(
  pos: THREE.Vector3,
  bodies: { pos: THREE.Vector3; mass: number }[],
  enableGR = true,
): THREE.Vector3 {
  const acc = new THREE.Vector3();
  for (const b of bodies) {
    const rVec = new THREE.Vector3().subVectors(b.pos, pos);
    const r = rVec.length();
    if (r < 1) continue;
    const aMag = G * b.mass / (r * r);
    const aVec = rVec.normalize().multiplyScalar(aMag);
    if (enableGR) {
      const rs = 2 * G * b.mass / (C * C);
      aVec.multiplyScalar(1 + 3 * rs / r);
    }
    acc.add(aVec);
  }
  return acc;
}

export function rk4Step(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  t: number,
  dt: number,
  accFn: (p: THREE.Vector3, v: THREE.Vector3, t: number) => THREE.Vector3,
): { pos: THREE.Vector3; vel: THREE.Vector3 } {
  const k1v = accFn(pos, vel, t);
  const k1p = vel.clone();
  const p2 = pos.clone().add(k1v.clone().multiplyScalar(dt * 0.5));
  const v2 = vel.clone();
  const k2v = accFn(p2, v2, t + dt * 0.5);
  const k2p = v2;
  const p3 = pos.clone().add(k2v.clone().multiplyScalar(dt * 0.5));
  const v3 = vel.clone();
  const k3v = accFn(p3, v3, t + dt * 0.5);
  const k3p = v3;
  const p4 = pos.clone().add(k3v.clone().multiplyScalar(dt));
  const v4 = vel.clone();
  const k4v = accFn(p4, v4, t + dt);

  const newPos = pos.clone().add(k1p.clone().multiplyScalar(dt / 6)).add(k2p.clone().multiplyScalar(dt / 3)).add(k3p.clone().multiplyScalar(dt / 3)).add(v4.clone().multiplyScalar(dt / 6));

  const newVel = vel.clone().add(k1v.clone().multiplyScalar(dt / 6)).add(k2v.clone().multiplyScalar(dt / 3)).add(k3v.clone().multiplyScalar(dt / 3)).add(k4v.clone().multiplyScalar(dt / 6));

  return { pos: newPos, vel: newVel };
}

export function deltaVHohmann(r1: number, r2: number, mu: number) {
  const v1 = Math.sqrt(mu / r1);
  const v2 = Math.sqrt(mu / r2);
  const vt1 = Math.sqrt(mu * (2 / r1 - 2 / (r1 + r2)));
  const vt2 = Math.sqrt(mu * (2 / r2 - 2 / (r1 + r2)));
  return {
    dv1: vt1 - v1,
    dv2: v2 - vt2,
    transferTime: Math.PI * Math.sqrt((r1 + r2) ** 3 / (8 * mu)),
  };
}

export function schwarzschildRadius(M: number): number {
  return 2 * G * M / (C * C);
}

export function mercuryPrecessionArcsecPerCentury(a: number, e: number, M: number = SOLAR_MASS): number {
  const rate = 6 * Math.PI * G * M / (a * (1 - e * e) * C * C);
  return rate * (100 * YEAR_SECS) * (180 / Math.PI) * 3600;
}
