export const CMB_TEMP = 2.72548;
export const CMB_PEAK_WAVELENGTH = 0.001063; // meters
export const CMB_PEAK_FREQ = 282e9;
export const CMB_ENERGY_DENSITY = 4.17e-14;
export const CMB_PHOTON_DENSITY = 410.7;
export const PLANCK_H = 6.62607015e-34;
export const BOLTZMANN_K = 1.380649e-23;
export const STEFAN_BOLTZMANN = 5.670374419e-8;
export const SOLAR_WIND_BASE_DENSITY = 5e6;
export const SOLAR_WIND_BASE_VELOCITY = 450e3;
export const SOLAR_WIND_ALFVEN_SPEED = 50e3;
export const SOLAR_WIND_TEMPERATURE = 1e5;
export const PROTON_MASS = 1.6726219e-27;
export const ELECTRON_MASS = 9.1093837e-31;
export const SOLAR_WIND_CHARGE = 1.602e-19;

export const MAGNETOSPHERIC_REGIONS = {
  bowShock: 1.0,
  magnetosheath: 0.8,
  magnetopause: 1.0,
  plasmaSheet: 0.5,
  radiationBelt: 0.3,
  ionosphere: 0.1,
};

export function solarWindDynamicPressure(distanceAU: number): number {
  const r = Math.max(distanceAU, 0.1);
  const density = SOLAR_WIND_BASE_DENSITY / (r * r);
  const velocity = SOLAR_WIND_BASE_VELOCITY * (0.8 + 0.2 * Math.sin(r * 10));
  return density * velocity * velocity * PROTON_MASS;
}

export function radiationPressureCoefficient(
  wavelength: number,
  particleSize: number,
  absorption: boolean,
): number {
  const x = 2 * Math.PI * particleSize / wavelength;
  if (x < 0.1) return absorption ? 0.5 : 0;
  if (x > 1000) return 2.0;
  return 1.0 + 0.5 * Math.exp(-x * 0.01);
}

export function solarSailAcceleration(
  area: number,
  mass: number,
  distanceAU: number,
  normal: number,
  absorption: boolean,
): number {
  const r = Math.max(distanceAU, 0.1);
  const Lsol = 3.828e26;
  const rSI = r * 149597870700;
  const flux = Lsol / (4 * Math.PI * rSI * rSI);
  const wavelength = 500e-9;
  const particleSize = 1e-9;
  const q = radiationPressureCoefficient(wavelength, particleSize, absorption);
  return (flux * area * q * normal) / mass;
}

export function magnetopauseStandoff(
  dynamicPressure: number,
  magMoment: number,
): number {
  const r0 = Math.pow(magMoment * magMoment / (2 * dynamicPressure), 1 / 6);
  return r0;
}

export function computeAleutianSpiraling(
  vInf: number,
  bMin: number,
  m: number,
  q: number,
  B0: number,
  L: number,
  tMax: number,
): { radius: number; pitch: number; trapped: boolean } {
  const rL = (m * vInf) / (q * B0);
  const vParallel = vInf * 0.5;
  const bouncePeriod = 2 * L / vParallel;
  const driftPeriod = (2 * Math.PI * B0 * L * L) / (vParallel * q * 0.01);
  const trapped = rL < bMin / 2;
  return {
    radius: rL,
    pitch: Math.abs(vParallel / vInf),
    trapped,
  };
}

export function cosmicRayFlux(
  energy: number,
  shielding: number,
  time: number,
  solarActivity: number,
): number {
  const baseCosmicRay = 4.5e-2;
  const modulationFactor = 1 + 0.3 * solarActivity * Math.sin(time / (11 * 365.25 * 86400));
  const shieldedFlux = baseCosmicRay * Math.exp(-shielding / 50);
  return shieldedFlux * modulationFactor;
}

export function getDbgRegion(
  pos: THREE.Vector3,
  magMoment: number,
  dynamicPressure: number,
  bField: THREE.Vector3,
): string {
  const r = pos.length();
  const standoff = magnetopauseStandoff(dynamicPressure, magMoment);
  if (r > standoff * 1.5) return "bow_shock";
  if (r > standoff * 1.1) return "magnetosheath";
  if (r > standoff) return "magnetopause";
  if (bField.length() > 1e-4) return "magnetosphere";
  return "ionosphere";
}
