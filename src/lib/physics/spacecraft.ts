import * as THREE from "three";
import {
  G,
  AU,
  SOLAR_MASS,
  EARTH_RADIUS,
  SOLAR_RADIUS,
  LEAD_SVC,
  AL_SVC,
  CARBON_FIBER_SVC,
  WATER_SVC,
  ALUMINUM_DENSITY,
  CARBON_FIBER_DENSITY,
  LEAD_DENSITY,
  STEFAN_BOLTZMANN,
  PROTON_MASS,
  SOLAR_WIND_BASE_DENSITY,
  SOLAR_WIND_BASE_VELOCITY,
  PLANCK_H,
  BOLTZMANN_K,
  getSolarRadiationAt,
  computeLocalGravity,
  getMagFieldAt,
  escapeVelocity,
  calculatePressureDifference,
  fuelConsumptionRate,
  tidalForce,
  solarSailForce,
  escapeVelocityAtRadius,
  dragCoefficientAtAltitude,
  getDragCoefficient as getCd,
  machNumberAt,
  machNumberVec,
} from "./units";

export interface SpacecraftComponent {
  id: string;
  name: string;
  type: "hull" | "propulsion" | "power" | "avionics" | "thermal" | "science" | "docking" | "crew" | "cargo" | "antenna" | "radiator" | "tank";
  mass: number;
  volume: number;
  surfaceAreaExterior: number;
  surfaceAreaInterior: number;
  material: {
    density: number;
    yieldStrength: number;
    albedo: number;
    emissivity: number;
    svc: number;
    meltingTemp: number;
  };
  armorMm: number;
  ratedInternalPSI: number;
  criticalOpTempMin: number;
  criticalOpTempMax: number;
  radiationHardening: number;
  powerConsumption: number;
  redundancy: boolean;
  failureTemp: number;
}

export interface DamageModel {
  componentId: string;
  structuralIntegrity: number;
  thermalStress: number;
  radiationDose: number;
  pressureLoad: number;
  micrometeoroidPunctureHoles: number;
  empCharge: number;
  totalHealth: number;
}

export interface RadiationEnvironment {
  doseRate: number;
  totalDose: number;
  trappedParticleFlux: number;
  solarParticleEvent: boolean;
  cmeArrivalTime: number | null;
  geomagneticStormKIndex: number;
  cmbEnergyPerM3: number;
  cmbPhotonFlux: number;
}

export interface SpacecraftEnvironment {
  externalPressure: number;
  externalTemperature: number;
  solarWindPressure: number;
  radiationBeltsDose: number;
  shockwaveArrival: number | null;
  cmbg: number;
  localGravity: THREE.Vector3;
  magneticField: THREE.Vector3;
  trappedRadiation: boolean;
}

export interface SpacecraftState {
  id: string;
  name: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  angularVelocity: THREE.Vector3;
  totalMass: number;
  totalVolume: number;
  totalExteriorSurface: number;
  totalInteriorSurface: number;
  fuelMass: number;
  dryMass: number;
  maxDeltaV: number;
  parts: SpacecraftComponent[];
  damageStates: Map<string, DamageModel>;
  environment: SpacecraftEnvironment;
  radiation: RadiationEnvironment;
}

export function computeSpacecraftStateFromParts(parts: SpacecraftComponent[]): {
  totalMass: number;
  totalVolume: number;
  totalExteriorSurface: number;
  totalInteriorSurface: number;
  totalDeltaV: number;
  fuelMass: number;
  dryMass: number;
  avgRadHard: number;
  minArmorMm: number;
  maxInternalPSI: number;
  totalPowerConsumption: number;
  redundantSystems: number;
} {
  let totalMass = 0;
  let totalVolume = 0;
  let totalExteriorSurface = 0;
  let totalInteriorSurface = 0;
  let fuelMass = 0;
  let dryMass = 0;
  let totalDeltaV = 0;
  let avgRadHardAccum = 0;
  let radHardCount = 0;
  let minArmorMm = Infinity;
  let maxInternalPSI = 0;
  let totalPowerConsumption = 0;
  let redundantSystems = 0;

  for (const part of parts) {
    totalMass += part.mass;
    totalVolume += part.volume;
    totalExteriorSurface += part.surfaceAreaExterior;
    totalInteriorSurface += part.surfaceAreaInterior;
    
    if (part.type === "propulsion" || part.type === "tank") {
      const propellantMass = part.mass * 0.85;
      fuelMass += propellantMass;
      dryMass += part.mass - propellantMass;
      if (part.type === "propulsion") {
        const isp = 350;
        totalDeltaV += isp * 9.81 * Math.log(totalMass / Math.max(dryMass + totalMass - fuelMass, 1));
      }
    } else {
      dryMass += part.mass;
    }

    if (part.radiationHardening > 0) {
      avgRadHardAccum += part.radiationHardening;
      radHardCount++;
    }
    minArmorMm = Math.min(minArmorMm, part.armorMm);
    maxInternalPSI = Math.max(maxInternalPSI, part.ratedInternalPSI);
    totalPowerConsumption += part.powerConsumption;
    if (part.redundancy) redundantSystems++;
  }

  return {
    totalMass,
    totalVolume,
    totalExteriorSurface,
    totalInteriorSurface,
    totalDeltaV,
    fuelMass,
    dryMass,
    avgRadHard: radHardCount > 0 ? avgRadHardAccum / radHardCount : 0,
    minArmorMm: minArmorMm === Infinity ? 0 : minArmorMm,
    maxInternalPSI,
    totalPowerConsumption,
    redundantSystems,
  };
}

export function createDefaultSpacecraft(name: string): SpacecraftComponent[] {
  return [
    {
      id: "hull-main",
      name: "Primary Pressure Hull",
      type: "hull",
      mass: 4500,
      volume: 85,
      surfaceAreaExterior: 120,
      surfaceAreaInterior: 90,
      material: {
        density: ALUMINUM_DENSITY,
        yieldStrength: 310e6,
        albedo: 0.3,
        emissivity: 0.05,
        svc: AL_SVC,
        meltingTemp: 933,
      },
      armorMm: 8,
      ratedInternalPSI: 14.7,
      criticalOpTempMin: -40,
      criticalOpTempMax: 85,
      radiationHardening: 0,
      powerConsumption: 0,
      redundancy: true,
      failureTemp: 400,
    },
    {
      id: "hull-crew",
      name: "Crew Module",
      type: "crew",
      mass: 3200,
      volume: 65,
      surfaceAreaExterior: 85,
      surfaceAreaInterior: 70,
      material: {
        density: ALUMINUM_DENSITY,
        yieldStrength: 310e6,
        albedo: 0.25,
        emissivity: 0.08,
        svc: AL_SVC,
        meltingTemp: 933,
      },
      armorMm: 12,
      ratedInternalPSI: 14.7,
      criticalOpTempMin: 18,
      criticalOpTempMax: 27,
      radiationHardening: 0.5,
      powerConsumption: 2500,
      redundancy: false,
      failureTemp: 350,
    },
    {
      id: "hull-cargo",
      name: "Cargo Bay",
      type: "cargo",
      mass: 2100,
      volume: 120,
      surfaceAreaExterior: 55,
      surfaceAreaInterior: 50,
      material: {
        density: 7850,
        yieldStrength: 350e6,
        albedo: 0.1,
        emissivity: 0.01,
        svc: LEAD_SVC,
        meltingTemp: 1538,
      },
      armorMm: 25,
      ratedInternalPSI: 0,
      criticalOpTempMin: -60,
      criticalOpTempMax: 60,
      radiationHardening: 1.0,
      powerConsumption: 200,
      redundancy: true,
      failureTemp: 600,
    },
    {
      id: "prop-main",
      name: "Main Engine",
      type: "propulsion",
      mass: 2800,
      volume: 30,
      surfaceAreaExterior: 25,
      surfaceAreaInterior: 15,
      material: {
        density: 4440,
        yieldStrength: 900e6,
        albedo: 0.15,
        emissivity: 0.3,
        svc: 0.1,
        meltingTemp: 1700,
      },
      armorMm: 18,
      ratedInternalPSI: 0,
      criticalOpTempMin: -20,
      criticalOpTempMax: 120,
      radiationHardening: 0.2,
      powerConsumption: 50000,
      redundancy: true,
      failureTemp: 900,
    },
    {
      id: "tank-fuel",
      name: "Fuel Tank",
      type: "tank",
      mass: 1800,
      volume: 60,
      surfaceAreaExterior: 50,
      surfaceAreaInterior: 45,
      material: {
        density: 2700,
        yieldStrength: 240e6,
        albedo: 0.4,
        emissivity: 0.02,
        svc: AL_SVC,
        meltingTemp: 933,
      },
      armorMm: 10,
      ratedInternalPSI: 300,
      criticalOpTempMin: -30,
      criticalOpTempMax: 50,
      radiationHardening: 0,
      powerConsumption: 0,
      redundancy: true,
      failureTemp: 350,
    },
    {
      id: "antenna",
      name: "High-Gain Antenna Array",
      type: "antenna",
      mass: 150,
      volume: 5,
      surfaceAreaExterior: 12,
      surfaceAreaInterior: 1,
      material: {
        density: 2700,
        yieldStrength: 240e6,
        albedo: 0.05,
        emissivity: 0.95,
        svc: 0.1,
        meltingTemp: 933,
      },
      armorMm: 2,
      ratedInternalPSI: 14.7,
      criticalOpTempMin: -50,
      criticalOpTempMax: 70,
      radiationHardening: 1.5,
      powerConsumption: 800,
      redundancy: true,
      failureTemp: 200,
    },
    {
      id: "power-solar",
      name: "Solar Array",
      type: "power",
      mass: 900,
      volume: 15,
      surfaceAreaExterior: 80,
      surfaceAreaInterior: 2,
      material: {
        density: 2330,
        yieldStrength: 70e6,
        albedo: 0.15,
        emissivity: 0.7,
        svc: CARBON_FIBER_SVC,
        meltingTemp: 1414,
      },
      armorMm: 1,
      ratedInternalPSI: 0,
      criticalOpTempMin: -80,
      criticalOpTempMax: 125,
      radiationHardening: 0.3,
      powerConsumption: -5000,
      redundancy: true,
      failureTemp: 160,
    },
    {
      id: "radiator",
      name: "Radiator System",
      type: "radiator",
      mass: 600,
      volume: 8,
      surfaceAreaExterior: 45,
      surfaceAreaInterior: 40,
      material: {
        density: 2700,
        yieldStrength: 200e6,
        albedo: 0.05,
        emissivity: 0.9,
        svc: AL_SVC,
        meltingTemp: 933,
      },
      armorMm: 3,
      ratedInternalPSI: 14.7,
      criticalOpTempMin: -40,
      criticalOpTempMax: 200,
      radiationHardening: 0,
      powerConsumption: 100,
      redundancy: false,
      failureTemp: 250,
    },
  ];
}

export function createDefaultSpacecraftState(name: string, position: THREE.Vector3, velocity: THREE.Vector3): SpacecraftState {
  const parts = createDefaultSpacecraft(name);
  const computed = computeSpacecraftStateFromParts(parts);
  
  const initialEnv: SpacecraftEnvironment = {
    externalPressure: 0,
    externalTemperature: 2.7,
    solarWindPressure: 0,
    radiationBeltsDose: 0,
    shockwaveArrival: null,
    cmbg: 2.72548,
    localGravity: new THREE.Vector3(0, 0, 0),
    magneticField: new THREE.Vector3(0, 0, 0),
    trappedRadiation: false,
  };

  const initialRad: RadiationEnvironment = {
    doseRate: 0,
    totalDose: 0,
    trappedParticleFlux: 0,
    solarParticleEvent: false,
    cmeArrivalTime: null,
    geomagneticStormKIndex: 1,
    cmbEnergyPerM3: 4.17e-14,
    cmbPhotonFlux: 410.7,
  };

  const damageStates = new Map<string, DamageModel>();
  for (const part of parts) {
    damageStates.set(part.id, {
      componentId: part.id,
      structuralIntegrity: 1,
      thermalStress: 0,
      radiationDose: 0,
      pressureLoad: 0,
      micrometeoroidPunctureHoles: 0,
      empCharge: 0,
      totalHealth: 1,
    });
  }

  return {
    id: `sc-${Date.now()}`,
    name,
    position: position.clone(),
    velocity: velocity.clone(),
    quaternion: new THREE.Quaternion(),
    angularVelocity: new THREE.Vector3(0, 0, 0),
    totalMass: computed.totalMass,
    totalVolume: computed.totalVolume,
    totalExteriorSurface: computed.totalExteriorSurface,
    totalInteriorSurface: computed.totalInteriorSurface,
    fuelMass: computed.fuelMass,
    dryMass: computed.dryMass,
    maxDeltaV: computed.totalDeltaV,
    parts,
    damageStates,
    environment: initialEnv,
    radiation: initialRad,
  };
}

export function updateSpacecraftEnvironment(
  spacecraft: SpacecraftState,
  body: { position: THREE.Vector3; mass: number; radius: number; hasMagneticField: boolean; magFieldStrength: number; magnetosphereRadius: number; radiationBelts: boolean; luminosity: number },
  distanceAU: number,
): { spacecraft: SpacecraftState; updatedEnv: SpacecraftEnvironment } {
  const pos = spacecraft.position;
  const rToBody = new THREE.Vector3().subVectors(pos, body.position);
  const dist = rToBody.length();

  const gravityInfo = computeLocalGravity({ radius: body.radius || EARTH_RADIUS, mass: body.mass } as any, pos);
  let externalTemp = 2.7;
  let extPressure = 1e-10;
  let solarWindP = 0;
  let radBeltDose = 0;
  let trappedRad = false;
  let Bfield = new THREE.Vector3();

  if (body.hasMagneticField && dist > (body.radius || 1)) {
    const radius = body.radius || EARTH_RADIUS;
    const magInfo = getMagFieldAt({
      radius,
      mass: body.mass,
    } as any, rToBody);
    const scaledR = dist / radius;
    const falloff = 1 / (scaledR * scaledR * scaledR);
    Bfield = magInfo.b.clone().multiplyScalar(falloff * 10);
    if (magInfo.trappedRadiation) {
      radBeltDose = 2.5 * falloff;
      trappedRad = true;
    }
  }

  if (body.luminosity && distanceAU > 0) {
    const scaledDist = Math.max(distanceAU, 0.1);
    const flux = getSolarRadiationAt(scaledDist, body.luminosity);
    const swDensity = SOLAR_WIND_BASE_DENSITY / (scaledDist * scaledDist);
    const swVel = SOLAR_WIND_BASE_VELOCITY;
    solarWindP = swDensity * swVel * swVel * PROTON_MASS;
    extPressure = solarWindP;
    if (scaledDist < 5) {
      externalTemp = 300 + 2000 * Math.exp(-scaledDist);
    }
  }

  const magR = body.magnetosphereRadius || 0;
  if (dist < magR * 1.5 && body.hasMagneticField) {
    const pressureRatio = solarWindP / (1e-12 + extPressure);
    const bStrength = Bfield.length();
    if (pressureRatio > 0.5 && bStrength < 0.001) {
      extPressure = 1e-6 * pressureRatio;
      externalTemp = 1e5;
    }
  }

  const updatedEnv: SpacecraftEnvironment = {
    externalPressure: extPressure,
    externalTemperature: externalTemp,
    solarWindPressure: solarWindP,
    radiationBeltsDose: radBeltDose,
    shockwaveArrival: null,
    cmbg: 2.72548,
    localGravity: gravityInfo.g,
    magneticField: Bfield,
    trappedRadiation: trappedRad,
  };

  return {
    spacecraft: spacecraft,
    updatedEnv,
  };
}

export function computeRadiationDose(sc: SpacecraftState, env: SpacecraftEnvironment, dtSeconds: number): RadiationEnvironment {
  const avgArmor = sc.parts.reduce((sum, p) => sum + p.armorMm, 0) / sc.parts.length;
  const effectiveShieldingMm = avgArmor * sc.parts.length > 0 ? 
    sc.parts.reduce((sum, p) => sum + p.armorMm * p.material.svc * p.surfaceAreaExterior, 0) / sc.totalExteriorSurface : 0;
  
  let doseRate = env.radiationBeltsDose || 0;
  
  for (const part of sc.parts) {
    if (part.radiationHardening > 0) {
      const hardFactor = (1 - part.radiationHardening) / Math.max(part.armorMm, 1);
      doseRate += hardFactor * 0.1;
    }
  }
  
  doseRate *= Math.exp(-effectiveShieldingMm / 50);

  const totalDose = sc.radiation.totalDose + doseRate * dtSeconds;
  
  let cmeDose = 0;
  if (env.solarWindPressure > 1e-9 && Math.random() < 0.00001) {
    cmeDose = 500;
  }

  return {
    doseRate,
    totalDose: totalDose + cmeDose,
    trappedParticleFlux: env.trappedRadiation ? (env.radiationBeltsDose || 0) * 1.5 : 0,
    solarParticleEvent: cmeDose > 0,
    cmeArrivalTime: cmeDose > 0 ? Date.now() : null,
    geomagneticStormKIndex: env.solarWindPressure > 5e-9 ? 8 : env.solarWindPressure > 1e-9 ? 4 : 1,
    cmbEnergyPerM3: 4.17e-14,
    cmbPhotonFlux: 410.7,
  };
}

export function applyThermalDamage(
  part: SpacecraftComponent,
  env: SpacecraftEnvironment,
  dtSeconds: number,
  au: number,
): { newTemp: number; damage: number; failure: boolean } {
  const r = 2 * (part.type === "radiator" || part.type === "antenna" ? 2 : 1);
  const flux = getSolarRadiationAt(Math.max(au, 0.1), 3.828e26);
  const absorbed = flux * part.surfaceAreaExterior * (1 - part.material.albedo);
  const emissivity = Math.max(part.material.emissivity, 0.01);
  const T_K = env.externalTemperature;
  const radiated = STEFAN_BOLTZMANN * emissivity * part.surfaceAreaExterior * (Math.pow(Math.max(T_K, 0) + 273.15, 4) - Math.pow(Math.max(2.7, env.externalTemperature) + 273.15, 4));
  const netPower = absorbed - radiated;
  const mass = Math.max(part.mass, 0.001);
  const specificHeat = 900;
  const deltaTemp = netPower * dtSeconds / (mass * specificHeat);
  const newTemp = Math.max(env.externalTemperature, env.externalTemperature + deltaTemp);
  const failThreshold = Math.max(part.criticalOpTempMax, part.failureTemp);
  const failure = newTemp > failThreshold + 50;
  const damage = Math.min(1, Math.abs(deltaTemp) / 100);
  return { newTemp, damage, failure };
}

export function computeHullIntegrity(
  part: SpacecraftComponent,
  env: SpacecraftEnvironment,
  damage: DamageModel,
  impactEnergy: number = 0,
): { pressureRisk: number; impactRisk: number; totalRisk: number } {
  const pressureRisk = part.ratedInternalPSI > 0
    ? calculatePressureDifference(part.ratedInternalPSI, env.externalPressure / 6895, part.armorMm, part.material.density).hullFailureRisk
    : 0;

  const impactRadius = Math.sqrt(part.armorMm * 5);
  const penetratorDiam = Math.sqrt(impactEnergy / 1e6);
  const puncture = penetratorDiam > impactRadius ? 1 : 0;
  const impactRisk = Math.max(0, Math.min(1, puncture - part.material.yieldStrength / 1e8));

  const thermalRisk = Math.min(1, damage.thermalStress);
  
  const totalRisk = Math.min(1, Math.max(pressureRisk, impactRisk, thermalRisk, damage.empCharge > 0.5 ? 1 : 0));
  return { pressureRisk, impactRisk, totalRisk };
}

export function simulateCraftKinematics(
  craft: SpacecraftState,
  allBodies: { pos: THREE.Vector3; mass: number }[],
  dt: number,
  useGR: boolean,
): SpacecraftState {
  const acc = new THREE.Vector3();
  const pos = craft.position;

  for (const b of allBodies) {
    const rVec = new THREE.Vector3().subVectors(b.pos, pos);
    const dist = rVec.length();
    if (dist < 20) continue;
    const aMag = (G * b.mass) / (dist * dist);
    const aVec = rVec.clone().normalize().multiplyScalar(aMag);
    if (useGR) {
      const rs = 2 * G * b.mass / (C * C);
      aVec.multiplyScalar(1 + 3 * rs / dist);
    }
    acc.add(aVec);
  }

  craft.velocity.add(acc.multiplyScalar(dt));
  craft.position.add(craft.velocity.clone().multiplyScalar(dt));

  const omega = craft.angularVelocity;
  const dq = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(omega.x * dt, omega.y * dt, omega.z * dt),
  );
  craft.quaternion.premultiply(dq);

  return craft;
}
