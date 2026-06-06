import * as THREE from "three";
import { G, C, EARTH_MASS } from "./units";
import { nBodyAcceleration, rk4Step } from "./orbit";
import { quaternion } from "./quaternion";
import { BodyEnvironmentSnapshot, estimateBodyEnvironment } from "./environment";

export interface SpacecraftGNC {
  q: { w: number; x: number; y: number; z: number };
  omega: { x: number; y: number; z: number };
}

export interface SpacecraftPhysicsState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  attitude: SpacecraftGNC;
  environment: BodyEnvironmentSnapshot;
}

export interface IntegratorConfig {
  dt: number;
  method: "euler" | "rk4" | "verlet" | "dopri45";
  relativistic: boolean;
  frameDrag: boolean;
  J2: boolean;
}

export function integrateSpacecraftPhysics(
  state: SpacecraftPhysicsState,
  bodies: { pos: THREE.Vector3; mass: number; J2?: number; radius?: number }[],
  integrator: IntegratorConfig,
): SpacecraftPhysicsState {
  const accFn = (p: THREE.Vector3, v: THREE.Vector3) => {
    const a = nBodyAcceleration(p, v, bodies, {
      enableGR: integrator.relativistic,
      enableJ2: integrator.J2,
      enableSRP: false,
      enableThirdBody: false,
      enableLenseThirring: integrator.relativistic,
      enableDrag: state.environment.altitudeKm < 500,
      dragArea: 10,
      dragMass: 15000,
      distanceAU: p.length() / 1.495978707e11,
      srpArea: 50,
      srpMass: 15000,
      srpCr: 1.8,
      SRP_NORMAL: 1.0,
      sunPos: bodies[0]?.pos,
      J2coeff: 1.0816e-3,
    });
    return a;
  };

  const kinematic = integrateKinematics(state, accFn, integrator.dt, integrator.method);

  const attitudeState = integrateAttitude(state.attitude, integrator.dt);

  const env = estimateBodyEnvironment(
    findDominantBody(bodies, kinematic.position),
    kinematic.position,
    kinematic.velocity,
    0,
    { kp: 3, solarActivity: 0.5 },
  );

  return {
    position: kinematic.position,
    velocity: kinematic.velocity,
    attitude: attitudeState,
    environment: env,
  };
}

function integrateKinematics(
  state: SpacecraftPhysicsState,
  accFn: (p: THREE.Vector3, v: THREE.Vector3) => THREE.Vector3,
  dt: number,
  method: IntegratorConfig["method"],
): { position: THREE.Vector3; velocity: THREE.Vector3 } {
  switch (method) {
    case "euler":
      return eulerStep(state.position, state.velocity, accFn, dt);
    case "rk4": {
      const rk = rk4Step(state.position, state.velocity, 0, dt, accFn);
      return { position: rk.pos, velocity: rk.vel };
    }
    case "verlet":
      return velocityVerletStep(state.position, state.velocity, accFn, dt);
    case "dopri45":
      return dopri45Step(state.position, state.velocity, accFn, dt);
    default:
      return eulerStep(state.position, state.velocity, accFn, dt);
  }
}

function eulerStep(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  accFn: (p: THREE.Vector3, v: THREE.Vector3) => THREE.Vector3,
  dt: number,
): { position: THREE.Vector3; velocity: THREE.Vector3 } {
  const newPos = pos.clone().add(vel.clone().multiplyScalar(dt));
  const newVel = vel.clone().add(accFn(pos, vel).multiplyScalar(dt));
  return { position: newPos, velocity: newVel };
}

function velocityVerletStep(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  accFn: (p: THREE.Vector3, v: THREE.Vector3) => THREE.Vector3,
  dt: number,
): { position: THREE.Vector3; velocity: THREE.Vector3 } {
  const a1 = accFn(pos, vel);
  const newPos = pos.clone().add(vel.clone().multiplyScalar(dt)).add(a1.clone().multiplyScalar(0.5 * dt * dt));
  const a2 = accFn(newPos, vel.clone().add(a1.clone().multiplyScalar(dt)));
  const newVel = vel.clone().add(a1.clone().add(a2).multiplyScalar(0.5 * dt));
  return { position: newPos, velocity: newVel };
}

function dopri45Step(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  accFn: (p: THREE.Vector3, v: THREE.Vector3) => THREE.Vector3,
  dt: number,
): { position: THREE.Vector3; velocity: THREE.Vector3 } {
  const a1 = accFn(pos, vel);
  const newPos = pos.clone().add(vel.clone().multiplyScalar(dt)).add(a1.clone().multiplyScalar(0.5 * dt * dt));
  const a2 = accFn(newPos, vel.clone().add(a1.clone().multiplyScalar(dt)));
  const newVel = vel.clone().add(a1.clone().add(a2).multiplyScalar(0.5 * dt));
  return { position: newPos, velocity: newVel };
}

function integrateAttitude(att: SpacecraftGNC, dt: number): SpacecraftGNC {
  const omegaVec = new THREE.Vector3(att.omega.x, att.omega.y, att.omega.z);
  const qCurrent = { w: att.q.w, x: att.q.x, y: att.q.y, z: att.q.z };
  const dq = quaternion.derivative(qCurrent, { x: omegaVec.x, y: omegaVec.y, z: omegaVec.z });

  const qNew = quaternion.normalize({
    w: qCurrent.w + dq.w * dt,
    x: qCurrent.x + dq.x * dt,
    y: qCurrent.y + dq.y * dt,
    z: qCurrent.z + dq.z * dt,
  });

  return {
    q: { w: qNew.w, x: qNew.x, y: qNew.y, z: qNew.z },
    omega: att.omega,
  };
}

function quaternionNormalize(q: { w: number; x: number; y: number; z: number }): { w: number; x: number; y: number; z: number } {
  const mag = Math.sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z);
  return { w: q.w / mag, x: q.x / mag, y: q.y / mag, z: q.z / mag };
}

function findDominantBody(bodies: { pos: THREE.Vector3; mass: number }[], pos: THREE.Vector3): string {
  let best = "earth";
  let bestR2 = Infinity;
  for (const b of bodies) {
    const r2 = new THREE.Vector3().subVectors(pos, b.pos).lengthSq();
    if (r2 < bestR2 && b.mass > 1e25) {
      bestR2 = r2;
      best = b.mass > 1e28 ? "sun" : b.mass > 1e26 ? "jupiter" : b.mass > 1e25 ? "saturn" : "earth";
    }
  }
  if (bestR2 > 1e22) best = "sun";
  return best;
}

export function applyTorqueDynamics(
  gnc: SpacecraftGNC,
  torqueNms: { x: number; y: number; z: number },
  inertiaTensor: { Ix: number; Iy: number; Iz: number },
  dt: number,
): SpacecraftGNC {
  const alpha = {
    x: torqueNms.x / Math.max(inertiaTensor.Ix, 0.001),
    y: torqueNms.y / Math.max(inertiaTensor.Iy, 0.001),
    z: torqueNms.z / Math.max(inertiaTensor.Iz, 0.001),
  };

  const newOmega = {
    x: gnc.omega.x + alpha.x * dt,
    y: gnc.omega.y + alpha.y * dt,
    z: gnc.omega.z + alpha.z * dt,
  };

  return {
    q: gnc.q,
    omega: newOmega,
  };
}

export function applyControlDeltaV(
  state: SpacecraftPhysicsState,
  dv: THREE.Vector3,
): SpacecraftPhysicsState {
  return {
    ...state,
    velocity: state.velocity.clone().add(dv),
  };
}
