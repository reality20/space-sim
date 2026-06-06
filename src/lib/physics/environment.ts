import * as THREE from "three";
import { G, EARTH_MASS, EARTH_RADIUS, ALUMINUM_DENSITY, SOLAR_MASS, C, STEFAN_BOLTZMANN, BOLTZMANN_K } from "./units";
import { computeLocalGravity, getSolarRadiationAt, getMagFieldAt, escapeVelocity } from "./units";

type BodyEntry = { id: string; mass: number; radius: number; magFieldStrength: number; temperature: number; luminosity: number };

const BODY_DB: BodyEntry[] = [
  { id: "sun", mass: 1.98847e30, radius: 6.957e8, magFieldStrength: 1e-3, temperature: 5778, luminosity: 3.828e26 },
  { id: "mercury", mass: 3.3011e23, radius: 2.4397e6, magFieldStrength: 3e-9, temperature: 440, luminosity: 0 },
  { id: "venus", mass: 4.8675e24, radius: 6.0518e6, magFieldStrength: 0, temperature: 737, luminosity: 0 },
  { id: "earth", mass: 5.9722e24, radius: 6.371e6, magFieldStrength: 3.12e-5, temperature: 288, luminosity: 0 },
  { id: "moon", mass: 7.342e22, radius: 1.7371e6, magFieldStrength: 0, temperature: 220, luminosity: 0 },
  { id: "mars", mass: 6.4171e23, radius: 3.3895e6, magFieldStrength: 2e-8, temperature: 210, luminosity: 0 },
  { id: "jupiter", mass: 1.8982e27, radius: 6.9911e7, magFieldStrength: 4.2e-4, temperature: 165, luminosity: 8.7e17 },
  { id: "saturn", mass: 5.6834e26, radius: 5.8232e7, magFieldStrength: 2.1e-4, temperature: 134, luminosity: 2.0e17 },
];

function getBodyById(id: string): BodyEntry {
  return BODY_DB.find((b) => b.id === id) ?? BODY_DB[3];
}

export interface BodyEnvironmentSnapshot {
  gravity: { x: number; y: number; z: number };
  gravityMagnitude: number;
  externalPressurePa: number;
  externalTemperatureK: number;
  magneticFieldB: { x: number; y: number; z: number };
  magneticFieldMagnitude: number;
  trappedRadiationActive: boolean;
  crDosePerDaySv: number;
  sepHazardKm: number;
  magnetopauseDistanceKm: number;
  radiationPressureN_m2: number;
  baseDoseRate: number;
  heliocentricRadiationDose: number;
  vanAllenInnerEdgeRe: number;
  vanAllenOuterEdgeRe: number;
  plasmaBeta: number;
  spectralIrradiance: number;
  bolometricFlux: number;
  spaceEnvironment: string;
  solarParticleEventScore: number;
  blackoutRiskScore: number;
  altitudeKm: number;
  speedOverEscape: number;
}

export function estimateBodyEnvironment(
  bodyId: string,
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  utcSec: number,
  extras?: { kp?: number; solarActivity?: number },
): BodyEnvironmentSnapshot {
  const body = getBodyById(bodyId);
  const r = pos.length();
  const altitude = r - (body?.radius ?? EARTH_RADIUS);
  const altitudeKm = altitude / 1e3;
  const gLocal = computeLocalGravity({ mass: body?.mass ?? EARTH_MASS, radius: body?.radius ?? EARTH_RADIUS }, pos);
  const v = vel.length();
  const vEsc = escapeVelocity({ mass: body?.mass ?? EARTH_MASS, radius: body?.radius ?? EARTH_RADIUS }, r);
  const magField = getMagFieldAt({ magFieldStrength: body?.magFieldStrength ?? 3e-5, radius: body?.radius ?? EARTH_RADIUS }, pos);
  const temp = body?.temperature ?? estimateTemperature(bodyId, r);

  const pressure = estimatePressure(bodyId, altitudeKm);
  const crDose = estimateCosmicRayDose(altitudeKm, extras?.solarActivity ?? 0.5, extras?.kp ?? 3);
  const sepHazard = magnetopauseDistance(bodyId, r, temp);
  const radiationFlux = getSolarRadiationAt(r / 1.495978707e11, body?.luminosity ?? 0);
  const magStrength = magField.b.length ? magField.b.length() : 3e-5;
  const magnetopause = MagnetopauseModel(magStrength, pressure);
  const blackoutScore = radiationFlux > 100 ? 0.1 : radiationFlux > 10 ? 0.025 : 0.0001;

  return {
    gravity: { x: gLocal.g.x, y: gLocal.g.y, z: gLocal.g.z },
    gravityMagnitude: gLocal.magnitude,
    externalPressurePa: pressure,
    externalTemperatureK: temp,
    magneticFieldB: magField.b ? { x: magField.b.x, y: magField.b.y, z: magField.b.z } : { x: 0, y: 0, z: 0 },
    magneticFieldMagnitude: magStrength,
    trappedRadiationActive: magStrength > 5e-8 && altitudeKm < 60000,
    crDosePerDaySv: crDose,
    sepHazardKm: sepHazard,
    magnetopauseDistanceKm: magnetopause,
    radiationPressureN_m2: radiationFlux,
    baseDoseRate: crDose / 24,
    heliocentricRadiationDose: heliocentricDose(r / 1.495978707e11),
    vanAllenInnerEdgeRe: 1.1 * (body?.radius ?? EARTH_RADIUS) / EARTH_RADIUS,
    vanAllenOuterEdgeRe: 6.6 * (body?.radius ?? EARTH_RADIUS) / EARTH_RADIUS,
    plasmaBeta: plasmaBeta(bodyId, r),
    spectralIrradiance: solarSpectralIrradiance(r / 1.495978707e11),
    bolometricFlux: bolometricSolarFlux(r / 1.495978707e11, body?.luminosity ?? 0),
    spaceEnvironment: classifySpaceEnvironment(bodyId, altitudeKm, radiationFlux),
    solarParticleEventScore: sepeventScore(extras?.solarActivity ?? 0.5, extras?.kp ?? 3),
    blackoutRiskScore: blackoutScore,
    altitudeKm,
    speedOverEscape: Math.max(0, v - vEsc),
  };
}

function estimateTemperature(bodyId: string, _r: number): number {
  if (bodyId === "sun") return 5778;
  return 200 + 100 * Math.random();
}

function estimatePressure(bodyId: string, altitudeKm: number): number {
  if (bodyId === "sun") return 1e4;
  if (bodyId === "moon") return 3e-15;
  if (bodyId === "mercury") return 5e-15;
  if (bodyId === "venus") return 9.2e6;
  if (bodyId === "earth") return atmosphericPressureEarth(altitudeKm);
  if (bodyId === "mars") return atmosphericPressureMars(altitudeKm);
  if (bodyId === "jupiter") return atmosphericPressureJupiter(altitudeKm);
  if (bodyId === "saturn") return 1e5;
  return 1e-6;
}

function atmosphericPressureEarth(altKm: number): number {
  const h = Math.max(altKm, 0);
  if (h < 11) return 101325 * Math.exp(-h / 8);
  if (h < 20) return 22632 * Math.exp(-(h - 11) / 6);
  if (h < 32) return 5474.9 * Math.exp(-(h - 20) / 7);
  if (h < 47) return 868.02 * Math.exp(-(h - 32) / 8);
  if (h < 51) return 110.91 * Math.exp(-(h - 47) / 10);
  return 66.938 * Math.exp(-(h - 51) / 10);
}

function atmosphericPressureMars(altKm: number): number {
  const h = Math.max(altKm, 0) * 1e3;
  return 636 * Math.exp(-h / 11000);
}

function atmosphericPressureJupiter(altKm: number): number {
  const h = Math.max(altKm, 0) * 1e3;
  return 1e5 * Math.exp(-h / 20000);
}

function magnetopauseDistance(_bodyId: string, _r: number, _temp: number): number {
  const Psw = 2e-9;
  const Mp = 8e22;
  return Math.pow(Mp * Mp / (2 * Psw), 1 / 6) / 1e3;
}

function estimateCosmicRayDose(altKm: number, solarActivity: number, kp: number): number {
  const base = 0.03;
  const altitudeMod = 1 + altKm / 10000;
  const solarMod = 1 + 0.3 * solarActivity;
  const kpMod = 1 + 0.1 * kp;
  return base * altitudeMod * solarMod * kpMod;
}

function heliocentricDose(au: number): number {
  return 0.1 / (au * au);
}

function plasmaBeta(_id: string, r: number): number {
  const b2 = 3e-5 * Math.pow(EARTH_RADIUS / r, 6);
  const n = 5e6;
  const p = n * BOLTZMANN_K * 1e6;
  return p / (b2 / (2 * 1.256e-6));
}

function solarSpectralIrradiance(au: number): number {
  return 1361 / (au * au);
}

function bolometricSolarFlux(au: number, luminosity: number): number {
  return luminosity / (4 * Math.PI * Math.pow(au * 1.495978707e11, 2));
}

function classifySpaceEnvironment(bodyId: string, altKm: number, _flux: number): string {
  if (bodyId === "sun" || altKm < 0) return "stellar atmosphere / surface";
  if (bodyId === "mercury") return "lunar-like exosphere";
  if (bodyId === "moon") return "lunar exosphere vacuum";
  if (bodyId === "venus") return "dense CO2 atmosphere";
  if (bodyId === "earth") {
    if (altKm < 10) return "troposphere";
    if (altKm < 50) return "stratosphere";
    if (altKm < 80) return "mesosphere";
    if (altKm < 700) return "ionosphere / thermosphere";
    return "exosphere / LEO-MEO-GEO";
  }
  if (bodyId === "mars") return "thin CO2 atmosphere";
  if (bodyId === "jupiter") return "turbulent H/He atmosphere";
  return "outer planet vacuum";
}

function sepeventScore(solarActivity: number, kp: number): number {
  return Math.min(1, solarActivity * kp / 30);
}

export const MagnetopauseModel = (B0: number, Psw: number): number => {
  return Math.pow(B0 * B0 / (2 * Psw), 1 / 6) / 1e3;
};
