import { orbitalVelocity as orbVel } from "@/lib/physics/orbit";

export interface Body {
  id: string;
  name: string;
  mass: number;
  radius: number;
  color: number;
  rotationPeriod: number;
  axialTilt: number;
  temperature?: number;
  luminosity?: number;
  hasMagneticField: boolean;
  magFieldStrength: number;
  magnetosphereRadius: number;
  radiationBelts: boolean;
  parents: string[];
  a: number;
  e: number;
  i: number;
  omega: number;
  w: number;
  M0: number;
  n: number;
  isGalaxy?: boolean;
  galaxySize?: number;
}

export const BODIES: Body[] = [
  {
    id: "sun", name: "Sun", mass: 1.98847e30, radius: 6.957e8, color: 0xffdd44,
    rotationPeriod: 25.05 * 86400, axialTilt: 0.126, temperature: 5778, luminosity: 3.828e26,
    hasMagneticField: true, magFieldStrength: 1e-4, magnetosphereRadius: 1e10, radiationBelts: false,
    parents: [], a: 0, e: 0, i: 0, omega: 0, w: 0, M0: 0, n: 0,
  },
  {
    id: "mercury", name: "Mercury", mass: 3.3011e23, radius: 2.4397e6, color: 0xaaaaaa,
    rotationPeriod: 58.646 * 86400, axialTilt: 0.034, temperature: 440,
    hasMagneticField: true, magFieldStrength: 3e-9, magnetosphereRadius: 1.4 * 6.371e6, radiationBelts: true,
    parents: ["sun"],
    a: 0.38709927 * 1.495978707e11, e: 0.20563593, i: 7.00499, omega: 48.33167, w: 29.12778, M0: 174.79478, n: 4.09233445e-7,
  },
  {
    id: "venus", name: "Venus", mass: 4.8675e24, radius: 6.0518e6, color: 0xffddaa,
    rotationPeriod: -243.018 * 86400, axialTilt: 3.096, temperature: 737,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["sun"],
    a: 0.72333566 * 1.495978707e11, e: 0.00677672, i: 3.3947, omega: 76.67969, w: 54.884, M0: 50.37616, n: 2.65433556e-7,
  },
  {
    id: "earth", name: "Earth", mass: 5.9722e24, radius: 6.371e6, color: 0x3366ff,
    rotationPeriod: 86400, axialTilt: 0.409, temperature: 288,
    hasMagneticField: true, magFieldStrength: 3.1e-5, magnetosphereRadius: 10 * 6.371e6, radiationBelts: true,
    parents: ["sun"],
    a: 1.00000261 * 1.495978707e11, e: 0.01671123, i: -0.00001531, omega: 0, w: 102.93768, M0: 358.617, n: 1.99098634e-7,
  },
  {
    id: "moon", name: "Moon", mass: 7.342e22, radius: 1.7371e6, color: 0xcccccc,
    rotationPeriod: 27.322 * 86400, axialTilt: 0.089, temperature: 220,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["earth"],
    a: 3.84467e8, e: 0.0549, i: 5.145, omega: 125.08, w: 318.06, M0: 135.27, n: 2.6617e-6,
  },
  {
    id: "mars", name: "Mars", mass: 6.4171e23, radius: 3.3895e6, color: 0xff4422,
    rotationPeriod: 1.025957 * 86400, axialTilt: 0.44, temperature: 210,
    hasMagneticField: true, magFieldStrength: 1.5e-8, magnetosphereRadius: 1.6 * 6.371e6, radiationBelts: true,
    parents: ["sun"],
    a: 1.52366231 * 1.495978707e11, e: 0.0933941, i: 1.84969, omega: 49.55954, w: 286.49683, M0: 19.373, n: 1.05860833e-7,
  },
  {
    id: "jupiter", name: "Jupiter", mass: 1.8982e27, radius: 6.9911e7, color: 0xffaa55,
    rotationPeriod: 0.41354 * 86400, axialTilt: 0.055, temperature: 165,
    hasMagneticField: true, magFieldStrength: 4.2e-4, magnetosphereRadius: 50 * 6.9911e7, radiationBelts: true,
    parents: ["sun"],
    a: 5.20336301 * 1.495978707e11, e: 0.04839266, i: 1.30496, omega: 100.47391, w: 273.867, M0: 20.020, n: 8.48646920e-8,
  },
  {
    id: "saturn", name: "Saturn", mass: 5.6834e26, radius: 5.8232e7, color: 0xeeddaa,
    rotationPeriod: 0.44401 * 86400, axialTilt: 0.466, temperature: 134,
    hasMagneticField: true, magFieldStrength: 2.1e-5, magnetosphereRadius: 20 * 5.8232e7, radiationBelts: true,
    parents: ["sun"],
    a: 9.53707032 * 1.495978707e11, e: 0.05386179, i: 2.48599, omega: 113.66242, w: 339.392, M0: 317.02, n: 3.18876869e-8,
  },
  {
    id: "uranus", name: "Uranus", mass: 8.681e25, radius: 2.5362e7, color: 0x99ddff,
    rotationPeriod: -0.71833 * 86400, axialTilt: 1.706, temperature: 76,
    hasMagneticField: true, magFieldStrength: 2.3e-5, magnetosphereRadius: 18 * 2.5362e7, radiationBelts: false,
    parents: ["sun"],
    a: 19.22941195 * 1.495978707e11, e: 0.04717, i: 0.772, omega: 74.006, w: 96.999, M0: 142.238, n: 1.207e-8,
  },
  {
    id: "neptune", name: "Neptune", mass: 1.02413e26, radius: 2.4622e7, color: 0x3355ff,
    rotationPeriod: 0.6713 * 86400, axialTilt: 0.494, temperature: 72,
    hasMagneticField: true, magFieldStrength: 1.4e-5, magnetosphereRadius: 24 * 2.4622e7, radiationBelts: false,
    parents: ["sun"],
    a: 30.10366151 * 1.495978707e11, e: 0.00859, i: 1.76996, omega: 131.784, w: 273.187, M0: 256.225, n: 5.279e-9,
  },
  {
    id: "pluto", name: "Pluto", mass: 1.303e22, radius: 1.188e6, color: 0xddccbb,
    rotationPeriod: 6.387 * 86400, axialTilt: 1.14, temperature: 44,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["sun"],
    a: 39.48 * 1.495978707e11, e: 0.2488, i: 17.16, omega: 110.299, w: 113.834, M0: 14.53, n: 2.66e-9,
  },
  {
    id: "ceres", name: "Ceres", mass: 9.393e20, radius: 4.73e5, color: 0xbbbbaa,
    rotationPeriod: 0.378 * 86400, axialTilt: 0.1, temperature: 168,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["sun"],
    a: 2.767 * 1.495978707e11, e: 0.0758, i: 10.587, omega: 80.33, w: 73.59, M0: 95.99, n: 7.48e-8,
  },
  {
    id: "eris", name: "Eris", mass: 1.66e22, radius: 1.163e6, color: 0xeeeeff,
    rotationPeriod: 8 * 86400, axialTilt: 0.2, temperature: 30,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["sun"],
    a: 67.85 * 1.495978707e11, e: 0.4407, i: 44.19, omega: 35.95, w: 151.64, M0: 205.56, n: 1.09e-9,
  },
  {
    id: "halley", name: "Halley", mass: 2.2e14, radius: 5.5e3, color: 0x554433,
    rotationPeriod: 2.2 * 86400, axialTilt: 0.3, temperature: 50,
    hasMagneticField: false, magFieldStrength: 0, magnetosphereRadius: 0, radiationBelts: false,
    parents: ["sun"],
    a: 17.8 * 1.495978707e11, e: 0.967, i: 162.3, omega: 58.4, w: 111.3, M0: 0, n: 1.2e-8,
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy",
    mass: 1.5e42,
    radius: 1.1e21,
    color: 0xbbccff,
    rotationPeriod: 0,
    axialTilt: 0.5,
    temperature: 0,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: [],
    a: 0, e: 0, i: 0, omega: 0, w: 0, M0: 0, n: 0,
    isGalaxy: true,
    galaxySize: 60,
  },
  {
    id: "triangulum",
    name: "Triangulum Galaxy",
    mass: 5e40,
    radius: 5e20,
    color: 0xaaccff,
    rotationPeriod: 0,
    axialTilt: 0.4,
    temperature: 0,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: [],
    a: 0, e: 0, i: 0, omega: 0, w: 0, M0: 0, n: 0,
    isGalaxy: true,
    galaxySize: 35,
  },
  {
    id: "sombrero",
    name: "Sombrero Galaxy",
    mass: 8e40,
    radius: 4e20,
    color: 0xffeebb,
    rotationPeriod: 0,
    axialTilt: 0.7,
    temperature: 0,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: [],
    a: 0, e: 0, i: 0, omega: 0, w: 0, M0: 0, n: 0,
    isGalaxy: true,
    galaxySize: 25,
  },
  {
    id: "whirlpool",
    name: "Whirlpool Galaxy",
    mass: 6e40,
    radius: 6e20,
    color: 0xccddff,
    rotationPeriod: 0,
    axialTilt: 0.3,
    temperature: 0,
    hasMagneticField: false,
    magFieldStrength: 0,
    magnetosphereRadius: 0,
    radiationBelts: false,
    parents: [],
    a: 0, e: 0, i: 0, omega: 0, w: 0, M0: 0, n: 0,
    isGalaxy: true,
    galaxySize: 45,
  },
];

export function getBody(id: string) {
  return BODIES.find((b) => b.id === id);
}

export function positionAt(body: Body, t: number, primaryMass = 1.98847e30): { pos: { x: number; y: number; z: number }; vel: { x: number; y: number; z: number } } {
  if (body.a === 0 || body.isGalaxy) {
    return { pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 } };
  }
  const result = orbVel(body.a, body.e, body.i, body.omega, body.w, body.M0, body.n, t, primaryMass);
  return {
    pos: { x: result.pos.x, y: result.pos.y, z: result.pos.z },
    vel: { x: result.vel.x, y: result.vel.y, z: result.vel.z },
  };
}
