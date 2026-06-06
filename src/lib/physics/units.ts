import * as THREE from "three";

export const AU = 1.495978707e11;
export const G = 6.6743e-11;
export const C = 299792458;
export const DEG2RAD = Math.PI / 180;
export const SOLAR_MASS = 1.98847e30;
export const EARTH_MASS = 5.9722e24;
export const JUPITER_MASS = 1.8982e27;
export const SOLAR_RADIUS = 6.957e8;
export const EARTH_RADIUS = 6.371e6;
export const JUPITER_RADIUS = 6.9911e7;
export const DAY_SECS = 86400;
export const YEAR_SECS = 365.25 * DAY_SECS;

export const SOLAR_WIND_BASE_DENSITY = 5e6;
export const SOLAR_WIND_BASE_VELOCITY = 450e3;
export const PROTON_MASS = 1.6726219e-27;
export const STEFAN_BOLTZMANN = 5.670374419e-8;
export const BOLTZMANN_K = 1.380649e-23;

export const LEAD_SVC = 11.34;
export const AL_SVC = 2.7;
export const WATER_SVC = 1.0;
export const POLYETHYLENE_SVC = 0.35;
export const CARBON_FIBER_SVC = 0.15;
export const BORON_SVC = 0.08;
export const WATER_DENSITY = 1000;
export const ALUMINUM_DENSITY = 2700;
export const CARBON_FIBER_DENSITY = 1600;
export const LEAD_DENSITY = 11340;
export const POLYETHYLENE_DENSITY = 940;

export function computeLocalGravity(body: { mass: number; radius: number }, pos: THREE.Vector3): { g: THREE.Vector3; magnitude: number } {
  const r = pos.length();
  if (r <= body.radius) {
    const depthFactor = r / Math.max(body.radius, 1);
    const g = G * body.mass * depthFactor / (body.radius * body.radius);
    return { g: pos.clone().normalize().multiplyScalar(-g), magnitude: g };
  }
  const gMag = G * body.mass / (r * r);
  return { g: pos.clone().normalize().multiplyScalar(-gMag), magnitude: gMag };
}

export function getSolarRadiationAt(au: number, luminosity: number = 3.828e26): number {
  return luminosity / (4 * Math.PI * (au * 1.495978707e11) * (au * 1.495978707e11));
}

export function getMagFieldAt(body: { magFieldStrength: number; radius: number }, pos: THREE.Vector3): { b: THREE.Vector3; trappedRadiation: boolean } {
  const r = pos.length();
  const Bmag = body.magFieldStrength * (body.radius / r) ** 3;
  const b = new THREE.Vector3(pos.y, -pos.x, pos.z).normalize().multiplyScalar(Bmag);
  return { b, trappedRadiation: false };
}

export function calculatePressureDifference(internalPSI: number, externalPSI: number, armorMm: number, materialDensity: number): { loadPerMm: number; requiredArmorMm: number; hullFailureRisk: number } {
  const deltaPSI = internalPSI - externalPSI;
  const hoopStressPSI = deltaPSI * (1000 / 0.145);
  const maxHoopPSI = materialDensity * armorMm * 0.1;
  const loadPerMm = hoopStressPSI / Math.max(armorMm, 0.01);
  const requiredMm = hoopStressPSI / (materialDensity * 0.15);
  const strainRatio = hoopStressPSI / Math.max(maxHoopPSI, 1);
  const failureRisk = Math.min(1, Math.pow(Math.max(0, strainRatio), 2));
  return { loadPerMm, requiredArmorMm: requiredMm, hullFailureRisk: failureRisk };
}

export function escapeVelocity(body: { mass: number; radius: number }, r: number): number {
  return Math.sqrt(2 * G * body.mass / Math.max(r, body.radius));
}
