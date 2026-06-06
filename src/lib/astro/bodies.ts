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
];

export function getBody(id: string) {
  return BODIES.find((b) => b.id === id);
}

export function positionAt(body: Body, t: number, primaryMass = 1.98847e30): { pos: { x: number; y: number; z: number }; vel: { x: number; y: number; z: number } } {
  if (body.a === 0) {
    return { pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 } };
  }
  const result = orbVel(body.a, body.e, body.i, body.omega, body.w, body.M0, body.n, t, primaryMass);
  return { pos: { x: result.pos.x, y: result.pos.y, z: result.pos.z }, vel: { x: result.vel.x, y: result.vel.y, z: result.vel.z } };
}
