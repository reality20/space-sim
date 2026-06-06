import * as THREE from "three";

export const AU = 1.495978707e11;
export const G = 6.6743e-11;
export const C = 299792458;
export const SOLAR_MASS = 1.98847e30;
export const EARTH_MASS = 5.9722e24;
export const JUPITER_MASS = 1.8982e27;
export const SOLAR_RADIUS = 6.957e8;
export const EARTH_RADIUS = 6.371e6;
export const JUPITER_RADIUS = 6.9911e7;
export const DAY_SECS = 86400;
export const YEAR_SECS = 365.25 * DAY_SECS;

export interface CelestialBody {
  id: string;
  name: string;
  mass: number;
  radius: number;
  color: number;
  rotationPeriod: number;
  axialTilt: number;
  obliquity: number;
  luminosity?: number;
  temperature?: number;
  hasMagneticField: boolean;
  magFieldStrength: number;
  magnetosphereRadius: number;
  radiationBelts: boolean;
  parents: string[];
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  longitudeAscendingNode: number;
  argumentPeriapsis: number;
  meanAnomalyEpoch: number;
  meanMotion: number;
  sphereRadius: number;
}

export interface SpacecraftPart {
  id: string;
  type: string;
  name: string;
  mass: number;
  volume: number;
  surfaceArea: number;
  material: string;
  yp: number;
  armorMm: number;
  ratedInternalPSI: number;
  criticalTemperature: number;
  radiationHardening: number;
  powerConsumption: number;
  redundancy: boolean;
}

export interface SpacecraftState {
  id: string;
  name: string;
  parts: SpacecraftPart[];
  totalMass: number;
  totalVolume: number;
  totalExteriorSurface: number;
  totalInteriorSurface: number;
  maxDeltaV: number;
  isp: number;
  fuelMass: number;
  dryMass: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  angularVelocity: THREE.Vector3;
  atmosphereMass: number;
  atmospherePresence: boolean;
}

export const DEFAULT_PARAMS = {
  enableGRAccurate: true,
  enableNBody: true,
  maxBodies: 8,
  timeScale: 3600,
  simSpeed: 1,
  paused: false,
  dopplerShift: true,
  lengthContraction: false,
  timeDilation: true,
  spinPrecession: true,
  tidalForces: true,
  solarWind: true,
  cosmicRays: true,
  cbg: true,
  meteors: true,
  solarStorms: true,
  radiationBelts: true,
};

export const KNOWN_BODIES: CelestialBody[] = [
  {
    id: "sun",
    name: "Sun",
    mass: SOLAR_MASS,
    radius: SOLAR_RADIUS,
    color: 0xffdd44,
    rotationPeriod: 25.05 * DAY_SECS,
    axialTilt: 0.126,
    obliquity: 0,
    luminosity: 3.828e26,
    temperature: 5778,
    hasMagneticField: true,
    magFieldStrength: 1e-4,
    magnetosphereRadius: 1e10,
    radiationBelts: false,
    parents: [],
    semiMajorAxis: 0,
    eccentricity: 0,
    inclination: 0,
    longitudeAscendingNode: 0,
    argumentPeriapsis: 0,
    meanAnomalyEpoch: 0,
    meanMotion: 0,
    sphereRadius: SOLAR_RADIUS,
  },
  {
    id: "mercury",
    name: "Mercury",
    mass: 3.3011e23,
    radius: 2.4397e6,
    color: 0xaaaaaa,
    rotationPeriod: 58.646 * DAY_SECS,
    axialTilt: 0.034,
    obliquity: 0.122,
    temperature: 440,
    hasMagneticField: true,
    magFieldStrength: 3e-9,
    magnetosphereRadius: 1.4 * EARTH_RADIUS,
    radiationBelts: true,
    parents: ["sun"],
    semiMajorAxis: 0.38709927 * AU,
    eccentricity: 0.20563593,
    inclination: 7.00499,
    longitudeAscendingNode: 48.33167,
    argumentPeriapsis: 29.12778,
    meanAnomalyEpoch: 174.79478,
    meanMotion: 4.09233445e-7,
    sphereRadius: 2.4397e6,
  },
  {
    id: "venus",
    name: "Venus",
    mass: 4.8675e24,
    radius: 6.0518e6,
    color: 0xffddaa,
    rotationPeriod: -243.018 * DAY_SECS,
    axialTilt: 3.096,
    obliquity: 177.36,
    temperature: 737,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: ["sun"],
    semiMajorAxis: 0.72333566 * AU,
    eccentricity: 0.00677672,
    inclination: 3.3947,
    longitudeAscendingNode: 76.67969,
    argumentPeriapsis: 54.884,
    meanAnomalyEpoch: 50.37616,
    meanMotion: 2.65433556e-7,
    sphereRadius: 6.0518e6,
  },
  {
    id: "earth",
    name: "Earth",
    mass: EARTH_MASS,
    radius: EARTH_RADIUS,
    color: 0x3366ff,
    rotationPeriod: DAY_SECS,
    axialTilt: 0.409,
    obliquity: 23.44,
    temperature: 288,
    hasMagneticField: true,
    magFieldStrength: 3.1e-5,
    magnetosphereRadius: 10 * EARTH_RADIUS,
    radiationBelts: true,
    parents: ["sun"],
    semiMajorAxis: 1.00000261 * AU,
    eccentricity: 0.01671123,
    inclination: -0.00001531,
    longitudeAscendingNode: 0,
    argumentPeriapsis: 102.93768,
    meanAnomalyEpoch: 358.617,
    meanMotion: 1.99098634e-7,
    sphereRadius: EARTH_RADIUS,
  },
  {
    id: "moon",
    name: "Moon",
    mass: 7.342e22,
    radius: 1.7371e6,
    color: 0xcccccc,
    rotationPeriod: 27.322 * DAY_SECS,
    axialTilt: 0.089,
    obliquity: 6.68,
    temperature: 220,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: ["earth"],
    semiMajorAxis: 3.84467e8,
    eccentricity: 0.0549,
    inclination: 5.145,
    longitudeAscendingNode: 125.08,
    argumentPeriapsis: 318.06,
    meanAnomalyEpoch: 135.27,
    meanMotion: 2.6617e-6,
    sphereRadius: 1.7371e6,
  },
  {
    id: "mars",
    name: "Mars",
    mass: 6.4171e23,
    radius: 3.3895e6,
    color: 0xff4422,
    rotationPeriod: 1.025957 * DAY_SECS,
    axialTilt: 0.44,
    obliquity: 25.19,
    temperature: 210,
    hasMagneticField: true,
    magFieldStrength: 1.5e-8,
    magnetosphereRadius: 1.6 * EARTH_RADIUS,
    radiationBelts: true,
    parents: ["sun"],
    semiMajorAxis: 1.52366231 * AU,
    eccentricity: 0.0933941,
    inclination: 1.84969,
    longitudeAscendingNode: 49.55954,
    argumentPeriapsis: 286.49683,
    meanAnomalyEpoch: 19.373,
    meanMotion: 1.05860833e-7,
    sphereRadius: 3.3895e6,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    mass: JUPITER_MASS,
    radius: JUPITER_RADIUS,
    color: 0xffaa55,
    rotationPeriod: 0.41354 * DAY_SECS,
    axialTilt: 0.055,
    obliquity: 3.13,
    temperature: 165,
    hasMagneticField: true,
    magFieldStrength: 4.2e-4,
    magnetosphereRadius: 50 * JUPITER_RADIUS,
    radiationBelts: true,
    parents: ["sun"],
    semiMajorAxis: 5.20336301 * AU,
    eccentricity: 0.04839266,
    inclination: 1.30496,
    longitudeAscendingNode: 100.47391,
    argumentPeriapsis: 273.867,
    meanAnomalyEpoch: 20.020,
    meanMotion: 8.48646920e-8,
    sphereRadius: JUPITER_RADIUS,
  },
  {
    id: "saturn",
    name: "Saturn",
    mass: 5.6834e26,
    radius: 5.8232e7,
    color: 0xeeddaa,
    rotationPeriod: 0.44401 * DAY_SECS,
    axialTilt: 0.466,
    obliquity: 26.73,
    temperature: 134,
    hasMagneticField: true,
    magFieldStrength: 2.1e-5,
    magnetosphereRadius: 20 * 5.8232e7,
    radiationBelts: true,
    parents: ["sun"],
    semiMajorAxis: 9.53707032 * AU,
    eccentricity: 0.05386179,
    inclination: 2.48599,
    longitudeAscendingNode: 113.66242,
    argumentPeriapsis: 339.392,
    meanAnomalyEpoch: 317.02,
    meanMotion: 3.18876869e-8,
    sphereRadius: 5.8232e7,
  },
];

export const ALBEDO: Record<string, number> = {
  sun: 1,
  mercury: 0.12,
  venus: 0.75,
  earth: 0.30,
  moon: 0.12,
  mars: 0.25,
  jupiter: 0.52,
  saturn: 0.47,
};

export function getSolarRadiationAt(au: number, luminosity: number = 3.828e26): number {
  return luminosity / (4 * Math.PI * au * au);
}

export function grAlphaForce(
  pos1: THREE.Vector3,
  pos2: THREE.Vector3,
  m1: number,
  m2: number,
): THREE.Vector3 {
  const rVec = new THREE.Vector3().subVectors(pos2, pos1);
  const r = rVec.length();
  if (r < 1e-15) return new THREE.Vector3();
  const F_GR = (G * m1 * m2) / (r * r * r) * (1 + 3 * G * (m1 + m2) / (r * C * C));
  return rVec.normalize().multiplyScalar(F_GR * (m2 > 0 ? 1 : -1));
}

export function grDilation(dt: number, potential: number): number {
  const phi = G * potential;
  return Math.abs(dt) * (1 + 2 * phi / (C * C));
}

export function computeLocalGravity(
  body: CelestialBody,
  pos: THREE.Vector3,
): { g: THREE.Vector3; magnitude: number } {
  const r = pos.length();
  if (r <= body.radius) {
    const depthFactor = r / Math.max(body.radius, 1);
    const g = G * body.mass * depthFactor / (body.radius * body.radius);
    return { g: pos.normalize().multiplyScalar(-g), magnitude: g };
  }
  const gMag = G * body.mass / (r * r);
  return { g: pos.clone().normalize().multiplyScalar(-gMag), magnitude: gMag };
}

export function coronalMassEjectionStrength(
  body: CelestialBody,
  time: number,
): number {
  if (!body.luminosity || body.id === "sun") {
    const cyclePhase = (time / (11 * YEAR_SECS)) % 1;
    const burstProbability = Math.max(0, Math.sin(cyclePhase * Math.PI * 2) * 0.3 + 0.05);
    return burstProbability * (Math.random() * 0.8 + 0.2);
  }
  const x = body.position?.x ?? 0;
  const y = body.position?.y ?? 0;
  const dist = Math.sqrt(x * x + y * y);
  if (dist < 1e10) {
    const falloff = 1 / Math.max(1, dist / 1e10);
    return falloff * 0.8;
  }
  return 0;
}

export function getMagFieldAt(body: CelestialBody, pos: THREE.Vector3): { b: THREE.Vector3; trappedRadiation: boolean } {
  if (!body.hasMagneticField) return { b: new THREE.Vector3(), trappedRadiation: false };
  const r = pos.length();
  const Bmag = body.magFieldStrength * (body.radius / r) ** 3;
  const b = new THREE.Vector3(pos.y, -pos.x, pos.z).normalize().multiplyScalar(Bmag);
  const trapped = body.radiationBelts && r < body.magnetosphereRadius * 3;
  return { b, trappedRadiation: trapped };
}

export function escapeVelocity(body: CelestialBody, r: number): number {
  return Math.sqrt(2 * G * body.mass / Math.max(r, body.radius));
}

export function orbitalPeriodSemiMajor(a: number, starMass: number = SOLAR_MASS): number {
  return 2 * Math.PI * Math.sqrt((a * a * a) / (G * starMass));
}

export function hitchhikersAnswer(): number {
  return 42;
}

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

export function effectiveShielding(svcLayers: number[]): number {
  const mass = svcLayers.reduce((max, e) => Math.max(max, e), 0);
  return mass;
}

export function calculatePressureDifference(
  internalPSI: number,
  externalPSI: number,
  armorMm: number,
  materialDensity: number,
): { loadPerMm: number; requiredArmorMm: number; hullFailureRisk: number } {
  const deltaPSI = internalPSI - externalPSI;
  const hoopStressPSI = deltaPSI * (1000 / 0.145);
  const maxHoopPSI = materialDensity * armorMm * 0.1;
  const loadPerMm = hoopStressPSI / Math.max(armorMm, 0.01);
  const requiredMm = hoopStressPSI / (materialDensity * 0.15);
  const strainRatio = hoopStressPSI / maxHoopPSI;
  const failureRisk = Math.min(1, Math.pow(straighten(straighten(strainRatio)), 2));
  return { loadPerMm, requiredArmorMm: requiredMm, hullFailureRisk: failureRisk };
}

export function straighten(x: number): number {
  return x > 1 ? 1 + (x - 1) * 0.1 : x;
}

export function thermalTransferRate(
  surfaceArea: number,
  deltaTemp: number,
  alpha: number,
): number {
  return alpha * surfaceArea * deltaTemp;
}

export function hvLimit(mass: number): number {
  return 1e-4 * Math.sqrt(mass / SOLAR_MASS);
}

export function tidalForce(
  mPrimary: number,
  mSecondary: number,
  distance: number,
  radius: number,
): THREE.Vector3 {
  const r = Math.max(distance, 1);
  const F = 2 * G * mPrimary * mSecondary * radius / (r * r * r);
  return new THREE.Vector3(F, 0, 0);
}

export function solarSailForce(area: number, au: number): number {
  const flux = getSolarRadiationAt(au, 3.828e26);
  return flux * area * 2;
}

export function atmosphericDrag(
  density: number,
  velocity: number,
  area: number,
  cd: number,
): number {
  return 0.5 * density * velocity * velocity * cd * area;
}

export function rocheLimit(
  rPrimary: number,
  rhoPrimary: number,
  rhoSecondary: number,
): number {
  return rPrimary * 2.44 * Math.cbrt(rhoPrimary / rhoSecondary);
}

export function threeBodyAlpha(m1: number, m2: number, m3: number, r12: number, r13: number, r23: number): number {
  return (m2 / r12 ** 3 + m3 / r13 ** 3 - 3 * (m2 / r12 ** 5 + m3 / r13 ** 5) * (r12 * r12));
}
