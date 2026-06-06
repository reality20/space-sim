import * as THREE from "three";
import { G, C, DEG2RAD } from "./units";
import {
  mercuryPrecessionArcsecPerCentury,
  schwarzschildRadiusJkg,
  relativisticTimeDilation,
  geodesicDeviation,
  lenseThirringPrecessionRate,
  frameDraggingAcceleration,
} from "./orbit";

export function computeSchwarzschildMetricCoeffs(mass: number, r: number): {
  g00: number; g11: number;
  effectivePotential: number;
  effectivePotentialDerivative: number;
} {
  const rs = schwarzschildRadiusJkg(mass);
  const g00 = 1 - rs / r;
  const g11 = -1 / (1 - rs / r);
  const effectivePotential = -G * mass / r + rs * C * C / (2 * r * r);
  const effectivePotentialDerivative = G * mass / (r * r) - rs * C * C / (r * r * r);
  return { g00, g11, effectivePotential, effectivePotentialDerivative };
}

export function computeKerrMetricCoeffs(
  mass: number,
  spinJ: number,
  r: number,
  theta: number,
): {
  Sigma: number;
  Delta: number;
  g00: number;
  g11: number;
  g33: number;
  ergosphereRadius: number;
  eventHorizonInner: number;
  eventHorizonOuter: number;
} {
  const rs = 2 * G * mass / (C * C);
  const a = spinJ / mass;
  const a2 = a * a;
  const r2 = r * r;
  const sin2 = Math.sin(theta) ** 2;

  const Sigma = r2 + a2 * Math.cos(theta) ** 2;
  const Delta = r2 - rs * r + a2;
  const g00 = 1 - rs * r / Sigma;
  const g11 = -Sigma / Delta;
  const g33 = -(r2 + a2 + rs * r * a2 * sin2 / Sigma) * sin2;

  const discriminant = rs * rs - 4 * a2;
  const r_plus = (rs + Math.sqrt(Math.max(0, discriminant))) / 2;
  const r_minus = (rs - Math.sqrt(Math.max(0, discriminant))) / 2;

  return { Sigma, Delta, g00, g11, g33, ergosphereRadius: rs, eventHorizonInner: r_minus, eventHorizonOuter: r_plus };
}

export function geodesicFirstIntegrals(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  mass: number,
): { conservedEnergy: number; conservedAngularMomentum: number; carterConstant: number } {
  const r = pos.length();
  const rs = 2 * G * mass / (C * C);
  const v = vel.length();
  const conservedEnergy = (1 - rs / r) * v;
  const h = new THREE.Vector3().crossVectors(pos, vel).length();
  const conservedAngularMomentum = h;
  const carterConstant = conservedEnergy * conservedEnergy / (C * C) - h * h / (r * r);
  return { conservedEnergy, conservedAngularMomentum, carterConstant };
}

export function relativisticOrbitalPrecession(
  a: number,
  e: number,
  i: number,
  M: number,
  J2: number,
  Re: number,
  mu: number,
): { relativisticPrecession: number; j2PrecessionRAAN: number; j2PrecessionArgPeri: number; totalPrecession: number } {
  const relativisticPrecession = mercuryPrecessionArcsecPerCentury(a, e, M);
  const n = Math.sqrt(mu / (a * a * a));
  const p = a * (1 - e * e);
  const j2PrecessionRAAN = -1.5 * n * J2 * Math.pow(Re / p, 2) * Math.cos(i);
  const j2PrecessionArgPeri = 1.5 * n * J2 * Math.pow(Re / p, 2) * (2 - 2.5 * Math.sin(i) ** 2);
  return { relativisticPrecession, j2PrecessionRAAN, j2PrecessionArgPeri, totalPrecession: relativisticPrecession + j2PrecessionArgPeri };
}

export function gravitationalRedshift(
  pos: THREE.Vector3,
  gravBody: { mass: number; pos: THREE.Vector3 },
): { z: number; frequencyShift: number } {
  const r = new THREE.Vector3().subVectors(pos, gravBody.pos).length();
  const rs = 2 * G * gravBody.mass / (C * C);
  const z = 1 / Math.sqrt(Math.max(1e-15, 1 - rs / Math.max(r, 1))) - 1;
  const frequencyShift = 1 / (1 + z);
  return { z, frequencyShift };
}

export function shapiroDelay(
  pos1: THREE.Vector3,
  pos2: THREE.Vector3,
  body: { mass: number; pos: THREE.Vector3 },
): number {
  const r1 = new THREE.Vector3().subVectors(pos1, body.pos).length();
  const r2 = new THREE.Vector3().subVectors(pos2, body.pos).length();
  const d = new THREE.Vector3().subVectors(pos1, pos2).length();
  const rs = 2 * G * body.mass / (C * C);
  const delay = (rs / C) * Math.log((r1 + r2 + d) / (r1 + r2 - d) + 1e-10);
  return delay;
}

export function gravitationalLensingDeflection(
  pos: THREE.Vector3,
  source: { pos: THREE.Vector3; mass: number },
  observer: { pos: THREE.Vector3 },
): number {
  const rSource = new THREE.Vector3().subVectors(source.pos, pos).length();
  const rObs = new THREE.Vector3().subVectors(observer.pos, pos).length();
  const rs = 2 * G * source.mass / (C * C);
  const impactParameter = Math.sqrt(rSource * rObs);
  return 4 * rs / (impactParameter * C);
}

export function christoffelSymbolsSchwarzschild(mass: number, r: number, theta: number): {
  christoffel_tt_r: number;
  christoffel_rr_r: number;
  christoffel_theta_theta_r: number;
  christoffel_phi_phi_r: number;
  christoffel_phi_phi_theta: number;
  christoffel_r_tt: number;
} {
  const rs = 2 * G * mass / (C * C);
  const f = 1 - rs / r;
  const fp = G * mass / (r * r);
  return {
    christoffel_tt_r: fp / f,
    christoffel_rr_r: -fp / f,
    christoffel_theta_theta_r: -r * (1 - f),
    christoffel_phi_phi_r: -r * (1 - f) * Math.sin(theta) ** 2,
    christoffel_phi_phi_theta: 2 * Math.cos(theta) * Math.sin(theta),
    christoffel_r_tt: G * mass * (1 - f) / (r * r),
  };
}

export function geodesicRHS_Kerr(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  mass: number,
  aSpin: number,
  _E: number,
  _Lz: number,
  _CarterQ: number,
): THREE.Vector3 {
  const r = pos.length();
  const theta = Math.acos(Math.max(-1, Math.min(1, pos.z / r)));
  const rs = 2 * G * mass / (C * C);
  const a = aSpin;
  const a2 = a * a;
  const r2 = r * r;
  const sin2 = Math.sin(theta) ** 2;
  const cos2 = Math.cos(theta) ** 2;
  const Sigma = r2 + a2 * cos2;
  const Delta = r2 - rs * r + a2;
  const dr_dlambda = (r2 + a2) / Sigma;
  const dTheta_dlambda = 0;
  const dPhi_dlambda = rs * a / (Sigma * r2);
  const phiHat = new THREE.Vector3(-Math.sin(Math.atan2(pos.y, pos.x)), Math.cos(Math.atan2(pos.y, pos.x)), 0);
  const thetaHat = new THREE.Vector3(pos.x * pos.z, pos.y * pos.z, -Math.sqrt(pos.x * pos.x + pos.y * pos.y));
  const rHat = pos.clone().normalize();
  return rHat.clone().multiplyScalar(Math.sqrt(Math.max(0, dr_dlambda))).add(phiHat.multiplyScalar(r * Math.sin(theta) * dPhi_dlambda)).add(thetaHat.multiplyScalar(r * dTheta_dlambda));
}

export function hubbleParameter(H0: number = 70): number {
  return H0 * 1000 / (1e6 * 3.086e22);
}

export function friedmannEquationFirst(H: number, a: number, _rho: number, _p: number, _Lambda: number = 0): number {
  return H * a;
}

export function cosmologicalRedshift(z: number): { luminosityDistance: number; angularDiameterDistance: number; lookbackTime: number } {
  const H0 = hubbleParameter(70);
  const OmegaM = 0.3;
  const OmegaL = 0.7;
  const integral = (n: number, steps: number = 1000) => {
    let sum = 0;
    for (let i = 0; i < steps; i++) {
      const zPrime = i / steps * n;
      sum += 1 / Math.sqrt(OmegaM * Math.pow(1 + zPrime, 3) + OmegaL);
    }
    return sum * n / steps;
  };
  const dC = C * integral(z) / H0;
  return { luminosityDistance: (1 + z) * dC, angularDiameterDistance: dC / (1 + z), lookbackTime: dC / C };
}

export function gravitationalWaveStrainH(distance: number, chirpMass: number, frequency: number): number {
  return 4 * Math.pow(G * chirpMass / (C * C), 5 / 3) * Math.pow(Math.PI * frequency / C, 2 / 3) / distance;
}

export function gravitationalWaveChirpRate(f: number, chirpMass: number): number {
  return (96 / 5) * Math.pow(Math.PI, 8 / 3) * Math.pow(G * chirpMass / Math.pow(C, 3), 5 / 3) * Math.pow(f, 11 / 3);
}

export function romerDelay(lightTravelTimeConst: number, orbitalRadius: number, trueAnomaly: number): number {
  return (orbitalRadius / C) * (1 + Math.sin(trueAnomaly));
}

export function ephemerisUncertainty(
  pos: THREE.Vector3,
  _vel: THREE.Vector3,
  covariancePos: number,
  _covarianceVel: number,
): THREE.Vector3 {
  return pos.clone().normalize().multiplyScalar(covariancePos);
}

export function coordinateTransformICRF_to_GCRF(posICRF: THREE.Vector3, epochJ2000: number): THREE.Vector3 {
  const gst = epochJ2000 % (24 * 3600);
  const gstRad = gst * 2 * Math.PI / (24 * 3600);
  const cosGST = Math.cos(gstRad);
  const sinGST = Math.sin(gstRad);
  return new THREE.Vector3(posICRF.x * cosGST - posICRF.y * sinGST, posICRF.x * sinGST + posICRF.y * cosGST, posICRF.z);
}
