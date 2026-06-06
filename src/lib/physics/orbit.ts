import * as THREE from "three";
import {
  G,
  AU,
  SOLAR_MASS,
  DEG2RAD,
  solveKepler,
  orbitalPositionVelocity,
  tidalForce,
  rocheLimit,
  grAlphaForce,
  CelestialBody,
} from "./units";

interface OrbitState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  acceleration: THREE.Vector3;
  angularMomentum: number;
  energy: number;
}

export function meanAnomaly(
  meanMotion: number,
  epochAnomaly: number,
  t: number,
): number {
  return epochAnomaly + meanMotion * t;
}

export function orbitalVelocity(
  body: CelestialBody,
  primary: CelestialBody,
  t: number,
): { pos: THREE.Vector3; vel: THREE.Vector3 } {
  const a = body.semiMajorAxis;
  const e = body.eccentricity;
  const i = body.inclination * DEG2RAD;
  const omega = body.longitudeAscendingNode * DEG2RAD;
  const w = body.argumentPeriapsis * DEG2RAD;
  const M0 = body.meanAnomalyEpoch * DEG2RAD;

  const M = meanAnomaly(body.meanMotion, M0, t);
  const E = solveKepler(M, e, 1e-10);

  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const nu = trueAnomaly(cosE, e);
  const r = a * (1 - e * cosE);

  const cosOmega = Math.cos(omega);
  const sinOmega = Math.sin(omega);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosNu = Math.cos(nu);
  const sinNu = Math.sin(nu);
  const cosI = Math.cos(i);
  const sinI = Math.sin(i);

  const posX = r * (cosOmega * cosW * cosNu - sinOmega * sinW * cosNu - cosOmega * sinW * sinNu * cosI - sinOmega * cosW * sinNu * cosI);
  const posY = r * (sinOmega * cosW * cosNu + cosOmega * sinW * cosNu - sinOmega * sinW * sinNu * cosI + cosOmega * cosW * sinNu * cosI);
  const posZ = r * (sinW * sinNu * sinI + cosW * cosNu * sinI);

  const mu = G * primary.mass;
  const sqrtMuA = Math.sqrt(mu / a);
  const term1 = e * sinE / Math.sqrt(1 - e * e);
  const cosH = (cosE - e) / (1 - e * cosE);
  const sinH = (Math.sqrt(1 - e * e) * sinE) / (1 - e * cosE);

  const hp = -sqrtMuA * sinH;
  const hq = sqrtMuA * (e + cosH) * Math.sqrt(1 - e * e) / (1 - e * cosE);

  const hpX = hp * (cosOmega * cosW - sinOmega * sinW * cosI);
  const hpY = hp * (sinOmega * cosW + cosOmega * sinW * cosI);
  const hpZ = hp * (sinW * sinI);

  const hqX = hq * (-cosOmega * sinW - sinOmega * cosW * cosI);
  const hqY = hq * (-sinOmega * sinW + cosOmega * cosW * cosI);
  const hqZ = hq * (cosW * sinI);

  return {
    pos: new THREE.Vector3(posX, posY, posZ),
    vel: new THREE.Vector3(hpX + hqX, hpY + hqY, hpZ + hqZ),
  };
}

export function solveKepler(M: number, e: number, tol: number): number {
  let E = M;
  for (let i = 0; i < 20; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

export function trueAnomaly(cosE: number, e: number): number {
  return Math.atan2(Math.sqrt(1 - e * e) * Math.sinMath.fromRadians(cosE), cosE - e);
}

export function deltaVHohmann(r1: number, r2: number, mu: number): { dv1: number; dv2: number; transferTime: number } {
  const v1 = Math.sqrt(mu / r1);
  const v2 = Math.sqrt(mu / r2);
  const vTransfer1 = Math.sqrt(mu * (2 / r1 - 2 / (r1 + r2)));
  const vTransfer2 = Math.sqrt(mu * (2 / r2 - 2 / (r1 + r2)));
  return {
    dv1: vTransfer1 - v1,
    dv2: v2 - vTransfer2,
    transferTime: Math.PI * Math.sqrt((r1 + r2) ** 3 / (8 * mu)),
  };
}

export function deltaVBplane(
  r1: number,
  r2: number,
  v1: number,
  mu: number,
  i1: number,
  i2: number,
  deltaL: number,
): number {
  const deltaI = Math.abs(i2 - i1) * DEG2RAD;
  return 2 * v1 * Math.sin(deltaI / 2) * (1 + Math.sin(deltaL * DEG2RAD));
}

export function mercuryPrecessionAngle(
  a: number,
  e: number,
  t: number,
  M: number = SOLAR_MASS,
): number {
  const precessionRate = 6 * Math.PI * G * M / (a * (1 - e * e) * C * C);
  return 43.0 * t / YEAR_SECS;
}

export function schwarzschildRadius(M: number): number {
  return 2 * G * M / (C * C);
}

export function grTimeFactor(r: number, M: number): number {
  const rs = schwarzschildRadius(M);
  if (r <= rs) return 0;
  return Math.sqrt(1 - rs / r);
}

export function nBodyAcceleration(
  pos: THREE.Vector3,
  allBodies: { pos: THREE.Vector3; mass: number }[],
  enableGR: boolean,
): THREE.Vector3 {
  const acc = new THREE.Vector3();
  for (const b of allBodies) {
    const rVec = new THREE.Vector3().subVectors(b.pos, pos);
    const r = rVec.length();
    if (r < 20) continue;
    const accMag = G * b.mass / (r * r);
    const nAcc = rVec.normalize().multiplyScalar(accMag);
    if (enableGR) {
      const rs = schwarzschildRadius(b.mass);
      const grCorrection = 1 + 3 * rs / r;
      nAcc.multiplyScalar(grCorrection);
    }
    acc.add(nAcc);
  }
  return acc;
}

export function spacecraftDeltaCD(
  v: number,
  density: number,
  cd: number,
  area: number,
): { drag: THREE.Vector3; heatingRate: number } {
  const speed = Math.min(v * 1000, 11200);
  const dragMag = 0.5 * density * v * v * cd * area;
  const heatingRate = 1e-6 * Math.pow(speed / 7800, 3) * 100;
  return {
    drag: new THREE.Vector3(-dragMag, 0, 0),
    heatingRate,
  };
}

export function fuelConsumptionRate(thrust: number, isp: number): number {
  return thrust / (isp * 9.81);
}

export function integrateRK4(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  t: number,
  dt: number,
  accelerationFn: (p: THREE.Vector3, v: THREE.Vector3, t: number) => THREE.Vector3,
): { pos: THREE.Vector3; vel: THREE.Vector3 } {
  const k1v = accelerationFn(pos, vel, t);
  const k1p = vel.clone();

  const p2 = pos.clone().add(k1v.clone().multiplyScalar(dt * 0.5));
  const v2 = vel.clone().add(k1v.clone().multiplyScalar(dt * 0.5));
  const k2v = accelerationFn(p2, v2, t + dt * 0.5);
  const k2p = v2;

  const p3 = pos.clone().add(k2v.clone().multiplyScalar(dt * 0.5));
  const v3 = vel.clone().add(k2v.clone().multiplyScalar(dt * 0.5));
  const k3v = accelerationFn(p3, v3, t + dt * 0.5);
  const k3p = v3;

  const p4 = pos.clone().add(k3v.clone().multiplyScalar(dt));
  const v4 = vel.clone().add(k3v.clone().multiplyScalar(dt));
  const k4v = accelerationFn(p4, v4, t + dt);

  const newPos = pos.clone()
    .add(k1p.multiplyScalar(dt / 6))
    .add(k2p.multiplyScalar(dt / 3))
    .add(k3p.multiplyScalar(dt / 3))
    .add(v4.multiplyScalar(dt / 6));
  const newVel = vel.clone()
    .add(k1v.multiplyScalar(dt / 6))
    .add(k2v.multiplyScalar(dt / 3))
    .add(k3v.multiplyScalar(dt / 3))
    .add(k4v.multiplyScalar(dt / 6));

  return { pos: newPos, vel: newVel };
}

export function computeState(body: CelestialBody, t: number, parentBody: CelestialBody): OrbitState {
  const { pos, vel } = orbitalVelocity(body, parentBody, t);
  const allPts = [
    { pos: new THREE.Vector3(0, 0, 0), mass: parentBody.mass },
    { pos, mass: body.mass },
  ];
  const acc = nBodyAcceleration(pos, allPts, true);
  const r = pos.length();
  const mom = new THREE.Vector3().crossVectors(pos, vel).length();
  const KE = 0.5 * body.mass * vel.lengthSq();
  const PE = -G * parentBody.mass * body.mass / Math.max(r, 1);
  const energy = KE + PE;
  return {
    position: pos,
    velocity: vel,
    acceleration: acc,
    angularMomentum: mom,
    energy,
  };
}

export function toRad(deg: number): number {
  return deg * Math.PI / 180;
}

export function computeDeltaVcircularize(state: OrbitState, body: CelestialBody): number {
  const r = state.position.length();
  const vCirc = Math.sqrt(G * body.mass / r);
  const vActual = state.velocity.length();
  return Math.abs(vCirc - vActual);
}

export function inclinationChangeDV(v: number, deltaI: number): number {
  return 2 * v * Math.sin((deltaI * DEG2RAD) / 2);
}
