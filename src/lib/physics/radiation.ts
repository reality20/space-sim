export const CMB_TEMP = 2.72548;
export const CMB_PEAK_WAVELENGTH = 0.001063;
export const CMB_ENERGY_DENSITY = 4.17e-14;
export const CMB_PHOTON_DENSITY = 410.7;
export const SOLAR_WIND_BASE_DENSITY = 5e6;
export const SOLAR_WIND_BASE_VELOCITY = 450e3;
export const SOLAR_WIND_TEMPERATURE = 1e5;
export const PROTON_MASS = 1.6726219e-27;
export const ELECTRON_MASS = 9.1093837e-31;
export const SOLAR_WIND_CHARGE = 1.602e-19;

export function solarWindDynamicPressure(distanceAU: number): number {
  const r = Math.max(distanceAU, 0.1);
  const density = SOLAR_WIND_BASE_DENSITY / (r * r);
  const velocity = SOLAR_WIND_BASE_VELOCITY;
  return density * velocity * velocity * PROTON_MASS;
}

export function radiationPressureCoefficient(wavelength: number, particleSize: number, absorption = true): number {
  const x = (2 * Math.PI * particleSize) / wavelength;
  if (x < 0.1) return absorption ? 0.5 : 0;
  if (x > 1000) return 2.0;
  return 1.0 + 0.5 * Math.exp(-x * 0.01);
}

export function solarSailAcceleration(area: number, mass: number, distanceAU: number, normal = 1, absorption = true): number {
  const r = Math.max(distanceAU, 0.1);
  const Lsol = 3.828e26;
  const rSI = r * 149597870700;
  const flux = Lsol / (4 * Math.PI * rSI * rSI);
  const q = radiationPressureCoefficient(500e-9, 1e-9, absorption);
  return (flux * area * q * normal) / mass;
}

export function magnetopauseStandoff(dynamicPressure: number, magMoment: number): number {
  return Math.pow(magMoment * magMoment / (2 * dynamicPressure), 1 / 6);
}

export function cosmicRayFlux(energy: number, shielding: number, time: number, solarActivity = 0.5): number {
  const baseCosmicRay = 4.5e-2;
  const modulation = 1 + 0.3 * solarActivity * Math.sin(time / (11 * 365.25 * 86400));
  return baseCosmicRay * Math.exp(-shielding / 50) * modulation;
}
