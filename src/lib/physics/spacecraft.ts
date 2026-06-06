import * as THREE from "three";
import { ALUMINUM_DENSITY, AL_SVC, CARBON_FIBER_SVC, LEAD_SVC } from "./units";
import { computeLocalGravity, getSolarRadiationAt, getMagFieldAt, calculatePressureDifference, escapeVelocity } from "./units";

export interface PartDef {
  id: string;
  type: string;
  name: string;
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
  criticalOpTempMax: number;
  radiationHardening: number;
  powerConsumption: number;
  redundancy: boolean;
  failureTemp: number;
}

export interface SpacecraftModel {
  id: string;
  name: string;
  parts: PartDef[];
}

export function computeFromParts(parts: PartDef[]) {
  let totalMass = 0;
  let totalVolume = 0;
  let exterior = 0;
  let interior = 0;
  for (const p of parts) {
    totalMass += p.mass;
    totalVolume += p.volume;
    exterior += p.surfaceAreaExterior;
    interior += p.surfaceAreaInterior;
  }
  return { totalMass, totalVolume, totalExteriorSurface: exterior, totalInteriorSurface: interior };
}

export function createDefaultModel(name: string): SpacecraftModel {
  const parts: PartDef[] = [
    {
      id: "hull-main", type: "hull", name: "Primary Pressure Hull",
      mass: 4500, volume: 85, surfaceAreaExterior: 120, surfaceAreaInterior: 90,
      material: { density: ALUMINUM_DENSITY, yieldStrength: 310e6, albedo: 0.3, emissivity: 0.05, svc: AL_SVC, meltingTemp: 933 },
      armorMm: 8, ratedInternalPSI: 14.7, criticalOpTempMax: 85, radiationHardening: 0, powerConsumption: 0, redundancy: true, failureTemp: 400,
    },
    {
      id: "hull-crew", type: "crew", name: "Crew Module",
      mass: 3200, volume: 65, surfaceAreaExterior: 85, surfaceAreaInterior: 70,
      material: { density: ALUMINUM_DENSITY, yieldStrength: 310e6, albedo: 0.25, emissivity: 0.08, svc: AL_SVC, meltingTemp: 933 },
      armorMm: 12, ratedInternalPSI: 14.7, criticalOpTempMax: 27, radiationHardening: 0.5, powerConsumption: 2500, redundancy: false, failureTemp: 350,
    },
    {
      id: "hull-cargo", type: "cargo", name: "Cargo Bay",
      mass: 2100, volume: 120, surfaceAreaExterior: 55, surfaceAreaInterior: 50,
      material: { density: 7850, yieldStrength: 350e6, albedo: 0.1, emissivity: 0.01, svc: LEAD_SVC, meltingTemp: 1538 },
      armorMm: 25, ratedInternalPSI: 0, criticalOpTempMax: 60, radiationHardening: 1.0, powerConsumption: 200, redundancy: true, failureTemp: 600,
    },
    {
      id: "prop-main", type: "propulsion", name: "Main Engine",
      mass: 2800, volume: 30, surfaceAreaExterior: 25, surfaceAreaInterior: 15,
      material: { density: 4440, yieldStrength: 900e6, albedo: 0.15, emissivity: 0.3, svc: 0.1, meltingTemp: 1700 },
      armorMm: 18, ratedInternalPSI: 0, criticalOpTempMax: 120, radiationHardening: 0.2, powerConsumption: 50000, redundancy: true, failureTemp: 900,
    },
    {
      id: "tank-fuel", type: "tank", name: "Fuel Tank",
      mass: 1800, volume: 60, surfaceAreaExterior: 50, surfaceAreaInterior: 45,
      material: { density: ALUMINUM_DENSITY, yieldStrength: 240e6, albedo: 0.4, emissivity: 0.02, svc: AL_SVC, meltingTemp: 933 },
      armorMm: 10, ratedInternalPSI: 300, criticalOpTempMax: 50, radiationHardening: 0, powerConsumption: 0, redundancy: true, failureTemp: 350,
    },
    {
      id: "antenna", type: "antenna", name: "High-Gain Antenna Array",
      mass: 150, volume: 5, surfaceAreaExterior: 12, surfaceAreaInterior: 1,
      material: { density: ALUMINUM_DENSITY, yieldStrength: 240e6, albedo: 0.05, emissivity: 0.95, svc: 0.1, meltingTemp: 933 },
      armorMm: 2, ratedInternalPSI: 14.7, criticalOpTempMax: 70, radiationHardening: 1.5, powerConsumption: 800, redundancy: true, failureTemp: 200,
    },
    {
      id: "power-solar", type: "power", name: "Solar Array",
      mass: 900, volume: 15, surfaceAreaExterior: 80, surfaceAreaInterior: 2,
      material: { density: 2330, yieldStrength: 70e6, albedo: 0.15, emissivity: 0.7, svc: CARBON_FIBER_SVC, meltingTemp: 1414 },
      armorMm: 1, ratedInternalPSI: 0, criticalOpTempMax: 125, radiationHardening: 0.3, powerConsumption: -5000, redundancy: true, failureTemp: 160,
    },
    {
      id: "radiator", type: "radiator", name: "Radiator System",
      mass: 600, volume: 8, surfaceAreaExterior: 45, surfaceAreaInterior: 40,
      material: { density: ALUMINUM_DENSITY, yieldStrength: 200e6, albedo: 0.05, emissivity: 0.9, svc: AL_SVC, meltingTemp: 933 },
      armorMm: 3, ratedInternalPSI: 14.7, criticalOpTempMax: 200, radiationHardening: 0, powerConsumption: 100, redundancy: false, failureTemp: 250,
    },
  ];
  return { id: "craft-1", name, parts };
}

export function evaluatePressure(parts: PartDef[], externalPressurePA: number) {
  const issues: { part: string; risk: number }[] = [];
  for (const p of parts) {
    if (p.ratedInternalPSI <= 0) continue;
    const psiExt = externalPressurePA / 6895;
    const diff = p.ratedInternalPSI - psiExt;
    const hoopPSI = diff * (1000 / 0.145);
    const maxHoop = p.material.density * p.armorMm * 0.1;
    const risk = Math.min(1, Math.pow(Math.max(0, hoopPSI / Math.max(maxHoop, 1)), 2));
    if (risk > 0.05) issues.push({ part: p.name, risk });
  }
  return issues;
}
