import * as THREE from "three";
import { G, DEG2RAD, SOLAR_MASS, C, YEAR_SECS } from "./units";

export function solveKepler(M: number, e: number, tol = 1e-12): number {
  let E = M;
  for (let i = 0; i < 60; i++) {
    const sinE = Math.sin(E);
    const cosE = Math.cos(E);
    const f = E - e * sinE - M;
    const fp = 1 - e * cosE;
    if (Math.abs(fp) < 1e-15) break;
    const dE = f / fp;
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

export function solveKeplerHyperbolic(M: number, e: number, tol = 1e-12): number {
  let H = Math.log((Math.sqrt(e) + Math.sqrt(e - 1)) / Math.sqrt(Math.max(M, 1e-15)));
  for (let i = 0; i < 60; i++) {
    const eH = Math.exp(H);
    const neH = e * eH;
    const f = eH * neH - neH + H - M;
    const fp = 2 * (eH - 1) * (eH - 1) * eH;
    if (Math.abs(fp) < 1e-15) break;
    const dH = f / fp;
    H -= dH;
    if (Math.abs(dH) < tol) break;
  }
  return H;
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
  const mu = G * parentMass;

  let E: number, r: number, nu: number, sqrtMuOverP: number;

  if (e < 1) {
    E = solveKepler(M % (2 * Math.PI), e, 1e-12);
    const cosE = Math.cos(E);
    const sinE = Math.sin(E);
    nu = Math.atan2(Math.sqrt(1 - e * e) * sinE, cosE - e);
    r = a * (1 - e * Math.cos(E));
    const p = a * (1 - e * e);
    sqrtMuOverP = Math.sqrt(mu / p);
  } else if (e > 1) {
    const Mmod = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    E = solveKeplerHyperbolic(Mmod, e, 1e-12);
    const eH = Math.exp(E);
    nu = 2 * Math.atan2(Math.sqrt(e + 1) * eH, Math.sqrt(e - 1));
    r = a * (e * Math.cosh(E) - 1);
    const p = a * (e * e - 1);
    sqrtMuOverP = Math.sqrt(mu / p);
  } else {
    nu = M + Math.PI / 2;
    r = a * (1 + Math.cos(nu));
    sqrtMuOverP = 0;
  }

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
  vel: THREE.Vector3,
  bodies: { pos: THREE.Vector3; mass: number; J2?: number; radius?: number }[],
  opts: {
    enableGR?: boolean;
    enableJ2?: boolean;
    enableSRP?: boolean;
    enableThirdBody?: boolean;
    enableLenseThirring?: boolean;
    enableDrag?: boolean;
    dragCoeff?: number;
    dragArea?: number;
    dragMass?: number;
    distanceAU?: number;
    srpArea?: number;
    srpMass?: number;
    srpCr?: number;
    SRP_NORMAL?: number;
    sunPos?: THREE.Vector3;
    J2coeff?: number;
  } = {},
): THREE.Vector3 {
  const {
    enableGR = true,
    enableJ2 = true,
    enableSRP = false,
    enableThirdBody = false,
    enableLenseThirring = false,
    enableDrag = false,
    dragCoeff = 2.2,
    dragArea,
    dragMass,
    distanceAU,
    srpArea,
    srpMass,
    srpCr = 1.8,
    SRP_NORMAL = 1.0,
    sunPos,
    J2coeff = 1.0816e-3,
  } = opts;

  const acc = new THREE.Vector3();

  for (const b of bodies) {
    const rVec = new THREE.Vector3().subVectors(b.pos, pos);
    const r = rVec.length();
    if (r < 1) continue;

    const rHat = rVec.clone().normalize();
    const r2 = r * r;

    const aMag = G * b.mass / r2;
    acc.add(rHat.clone().multiplyScalar(aMag));

    if (enableGR && b.mass > 1e25) {
      const rs = 2 * G * b.mass / (C * C);
      acc.multiplyScalar(1 + 3 * rs / (2 * r));
    }

    if (enableJ2 && b.radius && b.radius > 0 && r > b.radius * 1.1) {
      const muJ2 = G * b.mass;
      const ReJ2 = b.radius;
      const J2b = J2coeff;
      const p = b.pos.clone().normalize();
      const cosPhi = pos.clone().normalize().dot(p);
      const phi = Math.acos(Math.max(-1, Math.min(1, cosPhi)));
      const J2Factor = -1.5 * J2b * muJ2 * (ReJ2 * ReJ2) / (r * r * r * r);
      const dUJ2dr = 3 * J2Factor * (Math.cos(phi) * Math.cos(phi) - 1 / 3);
      const rHatJ2 = rVec.clone().normalize();
      acc.add(rHatJ2.multiplyScalar(dUJ2dr));
    }

    if (enableLenseThirring && b.mass > 1e25 && b.radius) {
      const rs = 2 * G * b.mass / (C * C);
      const aLT = 2 * G * b.mass / (C * C);
      const r3 = r * r * r;
      const aLTMag = aLT / (r3 * r2);
      const sHat = new THREE.Vector3(0, 0, 1).normalize();
      const aLTDir = new THREE.Vector3().crossVectors(sHat, rHat);
      acc.add(aLTDir.multiplyScalar(aLTMag));
    }
  }

  if (enableSRP && sunPos && srpArea && srpMass) {
    const rSunVec = new THREE.Vector3().subVectors(pos, sunPos);
    const rSun = rSunVec.length();
    if (rSun > 1e5) {
      const rSunSI = rSun;
      const flux = 3.828e26 / (4 * Math.PI * rSunSI * rSunSI);
      const Fs = flux * srpArea * srpCr * SRP_NORMAL;
      const aSRP = rSunVec.clone().normalize().multiplyScalar(Fs / srpMass);
      acc.add(aSRP);
    }
  }

  if (enableThirdBody && sunPos) {
    const rSunVec = new THREE.Vector3().subVectors(sunPos, pos);
    const rSun = rSunVec.length();
    if (rSun > 1e5 && bodies[0]) {
      const rBodyVec = new THREE.Vector3().subVectors(bodies[0].pos, pos);
      const rBody = rBodyVec.length();
      if (rBody > 1) {
        const aDir = rBodyVec.clone().normalize();
        const aMag = G * bodies[0].mass / (rBody * rBody);
        acc.add(aDir.multiplyScalar(aMag * 0.01));
      }
    }
  }

  if (enableDrag && dragArea && dragMass && distanceAU) {
    const rAU = Math.max(distanceAU, 0.1);
    const altitude = 400;
    const rho = 5e-11 * Math.exp(-(altitude / 50));
    const vRel = vel.length() - 7.8e3;
    const Fd = 0.5 * dragCoeff * rho * vRel * vRel * dragArea;
    const aDrag = Fd / dragMass;
    const vHat = vel.clone().normalize();
    acc.sub(vHat.multiplyScalar(aDrag));
  }

  return acc;
}

export function relativisticTimeDilation(
  vel: THREE.Vector3,
  pos: THREE.Vector3,
  gravBody: { mass: number; pos: THREE.Vector3 },
): { coordinateTime: number; properTime: number; gamma: number; gravitationalFactor: number } {
  const v = vel.length();
  const beta = v / C;
  const gamma = 1 / Math.sqrt(Math.max(1e-15, 1 - beta * beta));
  const rVec = new THREE.Vector3().subVectors(pos, gravBody.pos);
  const r = Math.max(rVec.length(), 1);
  const rs = 2 * G * gravBody.mass / (C * C);
  const gravitationalPotential = Math.sqrt(Math.max(1e-15, 1 - rs / r));
  const properTime = 1 / (gamma * gravitationalPotential);
  return {
    coordinateTime: 1,
    properTime,
    gamma,
    gravitationalFactor: gravitationalPotential,
  };
}

export function schwarzschildISCO(mass: number): number {
  return 6 * G * mass / (C * C);
}

export function schwarzschildPhotonSphere(mass: number): number {
  return 3 * G * mass / (C * C);
}

export function schwarzschildRadiusJkg(mass: number): number {
  return 2 * G * mass / (C * C);
}

export function schwarzschildRadius(M: number): number {
  return 2 * G * M / (C * C);
}

export function mercuryPrecessionArcsecPerCentury(a: number, e: number, M: number = SOLAR_MASS): number {
  const rate = 6 * Math.PI * G * M / (a * (1 - e * e) * C * C);
  return rate * (100 * YEAR_SECS) * (180 / Math.PI) * 3600;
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

export function jacobiIntegral(
  state: { pos: THREE.Vector3; vel: THREE.Vector3 },
  bodies: { mass: number; pos: THREE.Vector3 }[],
): number {
  let U = 0;
  for (const b of bodies) {
    const r = new THREE.Vector3().subVectors(state.pos, b.pos).length();
    U += -G * b.mass / r;
  }
  const v2 = state.vel.length() * state.vel.length();
  return 2 * U - v2;
}

export function hillSphere(massPrimary: number, massSecondary: number, a: number): number {
  return a * Math.pow(massSecondary / (3 * massPrimary), 1 / 3);
}

export function sphereOfInfluence(massPrimary: number, massSecondary: number, a: number): number {
  return a * Math.pow(massSecondary / massPrimary, 2 / 5);
}

export function orbitalPeriod(a: number, mu: number): number {
  return 2 * Math.PI * Math.sqrt(a * a * a / mu);
}

export function specificOrbitalEnergy(r: number, v: number, mu: number): number {
  return v * v / 2 - mu / r;
}

export function specificAngularMomentum(pos: THREE.Vector3, vel: THREE.Vector3): THREE.Vector3 {
  return new THREE.Vector3().crossVectors(pos, vel);
}

export function eccentricityVector(pos: THREE.Vector3, vel: THREE.Vector3, mu: number): THREE.Vector3 {
  const rHat = pos.clone().normalize();
  const h = specificAngularMomentum(pos, vel);
  const eVec = rHat
    .multiplyScalar((vel.length() * vel.length() - mu / pos.length()) / mu)
    .sub(h.clone().cross(vel).divideScalar(mu));
  return eVec;
}

export function orbitalEccentricity(pos: THREE.Vector3, vel: THREE.Vector3, mu: number): number {
  return eccentricityVector(pos, vel, mu).length();
}

export function semiMajorAxisFromEnergy(e: number, mu: number): number {
  if (Math.abs(e) < 1e-12) return Infinity;
  return -mu / (2 * e);
}

export function orbitalRadius(a: number, e: number, nu: number): number {
  return a * (1 - e * e) / (1 + e * Math.cos(nu));
}

export function trueAnomalyFromRadii(a: number, e: number, r: number): number {
  return Math.acos((a * (1 - e * e) / r - 1) / e);
}

export function visViva(r: number, a: number, mu: number): number {
  return Math.sqrt(mu * (2 / r - 1 / a));
}

export function orbitalPerturbationGaussVariational(
  state: { r: THREE.Vector3; v: THREE.Vector3 },
  perturbation: THREE.Vector3,
  mu: number,
  dt: number,
): { da: number; de: number; di: number; dOmega: number; dw: number; dM: number } {
  const r = state.r;
  const v = state.v;
  const rMag = r.length();
  const vMag = v.length();
  const h = new THREE.Vector3().crossVectors(r, v).length();
  const rHat = r.clone().normalize();
  const nDir = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1).cross(r), r)).normalize();

  const aDelta = perturbation;
  const theta = 0.1;
  const eApprox = 0.01;
  const sinThetaSafe = Math.sin(Math.max(1e-9, theta - 1e-9));

  const dOmega = rMag / h * aDelta.clone().cross(rHat).dot(nDir) / Math.sin(theta);
  const dw =
    (rMag / (h * sinThetaSafe)) * aDelta.dot(new THREE.Vector3().crossVectors(nDir, rHat).normalize()) +
    (rMag / h) * aDelta.dot(rHat);
  const p = rMag;
  const sqrt1MinusE2 = Math.sqrt(Math.max(1e-12, 1 - eApprox * eApprox));
  const da =
    2 / Math.sqrt(mu / (rMag * rMag * rMag)) * (Math.sin(1e-6) * aDelta.dot(rHat) * rMag / (h * sqrt1MinusE2) + (aDelta.dot(v) * vMag) / mu);
  const de =
    sqrt1MinusE2 / mu *
    aDelta.dot(
      r
        .clone()
        .multiplyScalar(Math.sin(1e-6))
        .add(rHat.clone().multiplyScalar(-(h * h / mu)))
        .normalize(),
    );
  const di = rMag / h * aDelta.dot(new THREE.Vector3().crossVectors(rHat, nDir));
  const cosE = h / (rMag * vMag);
  const sinE = r.length();
  const f = Math.atan2(sinE, cosE);
  const dM = h / (rMag * rMag * sqrt1MinusE2) * aDelta.length() * dt;

  return {
    da,
    de,
    di,
    dOmega,
    dw,
    dM,
  };
}

export function orbitDecayDrag(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  body: { radius: number; mass: number },
  opts: {
    Cd?: number;
    area?: number;
    mass?: number;
    scaleHeightKm?: number;
    rho0?: number;
  } = {},
): THREE.Vector3 {
  const { Cd = 2.2, area = 10, mass = 1000, scaleHeightKm = 50, rho0 = 5e-11 } = opts;
  const altitude = Math.max(0, pos.length() - body.radius);
  const scaleH = scaleHeightKm * 1000;
  const rho = rho0 * Math.exp(-altitude / scaleH);
  const vRel = vel.length();
  const Fd = 0.5 * Cd * rho * vRel * vRel * area;
  const aDrag = Fd / mass;
  const vHat = vel.clone().normalize();
  return vHat.multiplyScalar(-aDrag);
}

export function thirdBodyLagrangePerturbation(
  craft: { pos: THREE.Vector3; vel: THREE.Vector3 },
  thirdBody: { mass: number; pos: THREE.Vector3 },
  primary: { mass: number },
): THREE.Vector3 {
  const rCraft = craft.pos.length();
  const rThird = thirdBody.pos.length();
  const rCraftThird = new THREE.Vector3().subVectors(craft.pos, thirdBody.pos).length();
  if (rCraftThird < 1e5) return new THREE.Vector3();
  const aThird = G * thirdBody.mass / (rCraftThird * rCraftThird);
  const aVec = new THREE.Vector3().subVectors(thirdBody.pos, craft.pos).normalize().multiplyScalar(aThird);
  const R = rCraftThird;
  const Rm = Math.sqrt(rThird * rThird + rCraft * rCraft - 2 * rCraft * rThird);
  const aPrimary = G * primary.mass / (rCraft * rCraft);
  const ratioaOverR = aThird / Math.max(aPrimary, 1e-30);
  const ratioRm = R / Math.max(Rm, 1e-30);
  const lagrangeCoeff = ratioaOverR * ratioRm * (5 / 4 - ratioaOverR * ratioaOverR * (8 / 2 + ratioaOverR * ratioaOverR * 15 / 4));
  return aVec.multiplyScalar(Math.max(0, lagrangeCoeff));
}

export function solarRadiationPressureCannonball(
  pos: THREE.Vector3,
  sunPos: THREE.Vector3,
  opts: { area: number; mass: number; Cr: number; shadowFactor: number },
): THREE.Vector3 {
  const rVec = new THREE.Vector3().subVectors(pos, sunPos);
  const r = rVec.length();
  if (r < 1e5) return new THREE.Vector3();
  const flux = 3.828e26 / (4 * Math.PI * r * r);
  const Fp = flux * opts.area * opts.Cr * opts.shadowFactor;
  return rVec.clone().normalize().multiplyScalar(Fp / opts.mass);
}

export function relativisticGeodesicODE(
  state: { pos: THREE.Vector3; vel: THREE.Vector3 },
  bodyMass: number,
  _aSpin: number,
): { pos: THREE.Vector3; vel: THREE.Vector3 } {
  const r = state.pos.length();
  const rs = 2 * G * bodyMass / (C * C);
  const rHat = state.pos.clone().normalize();
  const rDotV = rHat.dot(state.vel);
  const v2 = state.vel.dot(state.vel);

  const factor = 1 - rs / r;
  const Christoffel_tt_r = G * bodyMass / (r * r * r) * factor;
  const Christoffel_rr_r = -G * bodyMass / (r * r * r) * (rs / (r * factor));

  const aGR = rHat
    .multiplyScalar(-Christoffel_tt_r * C * C - Christoffel_rr_r * rDotV * rDotV)
    .add(state.vel.clone().multiplyScalar(2 * Christoffel_rr_r * rDotV));

  return {
    pos: state.vel.clone(),
    vel: aGR,
  };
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

  const newPos = pos
    .clone()
    .add(k1p.clone().multiplyScalar(dt / 6))
    .add(k2p.clone().multiplyScalar(dt / 3))
    .add(k3p.clone().multiplyScalar(dt / 3))
    .add(v4.clone().multiplyScalar(dt / 6));

  const newVel = vel
    .clone()
    .add(k1v.clone().multiplyScalar(dt / 6))
    .add(k2v.clone().multiplyScalar(dt / 3))
    .add(k3v.clone().multiplyScalar(dt / 3))
    .add(k4v.clone().multiplyScalar(dt / 6));

  return { pos: newPos, vel: newVel };
}

export function propagateOrbitalElementsLagrange(
  a: number, e: number, iDeg: number, omegaDeg: number, wDeg: number, M0Deg: number,
  raanDot: number, argPeriDot: number, Mdot: number, t: number,
): { a: number; e: number; i: number; omega: number; w: number; M0: number } {
  return {
    a,
    e,
    i: iDeg + raanDot * t,
    omega: omegaDeg + argPeriDot * t,
    w: wDeg + (Mdot - raanDot - argPeriDot) * t,
    M0: M0Deg + Mdot * t,
  };
}

export function j2PerturbationRate(
  a: number, e: number, iDeg: number, mu: number, Re: number, J2: number,
): { da_dt: number; de_dt: number; di_dt: number; dOmega_dt: number; dw_dt: number; dM_dt: number } {
  const n = Math.sqrt(mu / (a * a * a));
  const p = a * (1 - e * e);
  const i = iDeg * DEG2RAD;
  return {
    da_dt: 0,
    de_dt: 0,
    di_dt: -0.75 * n * J2 * Math.pow(Re / p, 2) * Math.sin(2 * i),
    dOmega_dt: -1.5 * n * J2 * Math.pow(Re / p, 2) * Math.cos(i),
    dw_dt: 1.5 * n * J2 * Math.pow(Re / p, 2) * (2 - 2.5 * Math.sin(i) * Math.sin(i)),
    dM_dt: n + 0.75 * n * J2 * Math.pow(Re / p, 2) * (3 * Math.cos(i) * Math.cos(i) - 1) * Math.pow(1 - e * e, -3 / 2),
  };
}

export function lenseThirringPrecessionRate(
  a: number, e: number, iDeg: number, mu: number, spin: number, J2: number, Re: number,
): number {
  const n = Math.sqrt(mu / (a * a * a));
  const p = a * (1 - e * e);
  const gLT = (4 * G * spin) / (C * C * p * p);
  const gJ2 = 1.5 * J2 * n * Math.pow(Re / p, 2);
  return (gLT + gJ2) * 180 / Math.PI * 3600;
}

export function frameDraggingAcceleration(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  body: { mass: number; spinAngularMomentum: number; pos: THREE.Vector3 },
): THREE.Vector3 {
  const rVec = new THREE.Vector3().subVectors(pos, body.pos);
  const r = rVec.length();
  const rHat = rVec.clone().normalize();
  const aFD = 2 * G * body.spinAngularMomentum / (C * C * r * r * r * r * r * r);
  return new THREE.Vector3().crossVectors(rHat, vel).multiplyScalar(aFD);
}

export function eventHorizonGeodesic(mass: number, _a: number, Q: number): number {
  const rS = schwarzschildRadiusJkg(mass);
  return rS / 2 + Math.sqrt((rS * rS) / 4 - Q * Q);
}

export function geodesicDeviation(
  x1: THREE.Vector3,
  x2: THREE.Vector3,
  _v1: THREE.Vector3,
  _v2: THREE.Vector3,
  aBody: number,
): { xDotDot: THREE.Vector3 } {
  const xi = new THREE.Vector3().subVectors(x2, x1);
  const rMean = (x1.length() + x2.length()) / 2;
  const tidalCoeff = 2 * G * aBody / (C * C);
  const factor = 1 / (rMean * rMean * rMean);
  return { xDotDot: xi.clone().multiplyScalar(tidalCoeff * factor) };
}

export function relativisticEnergy(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  bodies: { mass: number; pos: THREE.Vector3 }[],
): { restEnergy: number; kineticEnergy: number; gravitationalEnergy: number; totalEnergy: number } {
  const m0 = 1.0;
  const vMag = vel.length();
  const gamma = 1 / Math.sqrt(Math.max(1e-15, 1 - (vMag / C) ** 2));
  const restEnergy = m0 * C * C;
  const kineticEnergy = (gamma - 1) * m0 * C * C;
  let gravitationalEnergy = 0;
  for (const b of bodies) {
    const r = new THREE.Vector3().subVectors(pos, b.pos).length();
    gravitationalEnergy += -G * m0 * b.mass / r;
  }
  return {
    restEnergy,
    kineticEnergy,
    gravitationalEnergy,
    totalEnergy: restEnergy * gamma + gravitationalEnergy,
  };
}

export function relativisticChargeAcceleration(
  charge: number,
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  Efield: THREE.Vector3,
  Bfield: THREE.Vector3,
  mass: number,
): THREE.Vector3 {
  const gamma = 1 / Math.sqrt(Math.max(1e-15, 1 - (vel.length() / C) ** 2));
  const eForce = Efield.clone().multiplyScalar(charge / mass);
  const vCrossB = new THREE.Vector3().crossVectors(vel, Bfield).multiplyScalar(charge / (gamma * mass));
  return eForce.add(vCrossB);
}

export function einsteinFieldEquationResidual(
  _metric: Record<string, number>,
  stressEnergy: { T00: number; T11: number },
  _G: number,
  _C: number,
): number {
  const maxAbs = Math.max(Math.abs(stressEnergy.T00), Math.abs(stressEnergy.T11), 1e-30);
  return Math.abs(stressEnergy.T00 - stressEnergy.T11) / maxAbs;
}
