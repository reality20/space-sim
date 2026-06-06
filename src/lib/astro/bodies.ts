import * as THREE from "three";
import { useRef, useMemo } from "react";
import { DEG2RAD } from "./units";

interface KnownPlanet {
  id: string;
  name: string;
  radius: number;
  color: [number, number, number];
  rotationPeriod: number;
  axialTilt: number;
  obliquity: number;
  luminosity: number;
  hasMagneticField: boolean;
  magnetosphereRadius: number;
  radiationBelts: boolean;
  temperature: number;
  isSun: boolean;
}

interface CelestialBodyProps {
  planet: KnownPlanet;
  orbitalRadius: number;
  eccentricity: number;
  inclination: number;
  meanAnomalyEpoch: number;
  meanMotion: number;
  argPeri: number;
  longAscNode: number;
  sphereRadius: number;
  name: string;
  color: number;
  mass: number;
  radius: number;
  temperature?: number;
  luminosity?: number;
  rotationPeriod?: number;
  axialTilt?: number;
  hasMagneticField?: boolean;
  magFieldStrength?: number;
  magFieldRadius?: number;
  isPaused: boolean;
  timeScale: number;
  simSpeed: number;
  currentTime: number;
  selectedBody: string | null;
  onSelect: (id: string) => void;
  showOrbits: boolean;
  showLabels: boolean;
  showCMB: boolean;
  luminositySun: number;
  radiiScaling: boolean;
}

export function createCelestialBodyMesh(
  bodyProps: {
    radius: number;
    color: number;
    rotationPeriod: number;
    axialTilt: number;
    isSun: boolean;
    luminosity: number;
    temperature: number;
    name: string;
    hasMagneticField: boolean;
    magnetosphereRadius: number;
    radiationBelts: boolean;
  },
) {
  const geometry = new THREE.SphereGeometry(1, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    color: bodyProps.color,
    roughness: bodyProps.isSun ? 1.0 : 0.8,
    metalness: bodyProps.isSun ? 0.0 : 0.3,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.z = bodyProps.axialTilt * DEG2RAD;

  return mesh;
}

export function createSunMesh(
  sunProps: { radius: number; color: number; temperature: number; luminosity: number; name: string; magnetosphereRadius: number; radiationBelts: boolean; },
) {
  const geometry = new THREE.SphereGeometry(1, 64, 64);
  const material = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
  const mesh = new THREE.Mesh(geometry, material);
  return mesh;
}

export function CelestialBodyMesh({
  radius,
  color,
  rotationPeriod,
  axialTilt,
  isSun,
  luminosity,
  temperature,
  name,
  hasMagneticField,
  magnetosphereRadius,
  radiationBelts,
}: Omit<CelestialBodyProps, "orbitalRadius" | "eccentricity" | "inclination" | "meanAnomalyEpoch" | "meanMotion" | "argPeri" | "longAscNode" | "sphereRadius" | "isPaused" | "timeScale" | "simSpeed" | "currentTime" | "selectedBody" | "onSelect" | "showOrbits" | "showLabels" | "showCMB" | "luminositySun" | "radiiScaling">) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    if (isSun) {
      return new THREE.MeshBasicMaterial({ color, fog: false });
    }
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.8,
      metalness: 0.3,
    });
  }, [isSun, color]);

  return <primitive object={new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), material)} ref={meshRef} />;
}

export function createOrbitCurve(
  semiMajor: number,
  e: number,
  incl: number,
  omega: number,
  w: number,
  segments: number = 128,
): THREE.BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const nu = (i / segments) * Math.PI * 2;
    const r = semiMajor * (1 - e * e) / (1 + e * Math.cos(nu));
    const cosO = Math.cos(omega);
    const sinO = Math.sin(omega);
    const cosW = Math.cos(w);
    const sinW = Math.sin(w);
    const cosNu = Math.cos(nu);
    const sinNu = Math.sin(nu);
    const cosI = Math.cos(incl);
    const sinI = Math.sin(incl);

    const x = r * (cosO * cosW * cosNu - sinO * sinW * cosNu - cosO * sinW * sinNu * cosI - sinO * cosW * sinNu * cosI);
    const y = r * (sinO * cosW * cosNu + cosO * sinW * cosNu - sinO * sinW * sinNu * cosI + cosO * cosW * sinNu * cosI);
    const z = r * (sinW * sinNu * sinI + cosW * cosNu * sinI);

    positions.push(x, y, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

export function SpacecraftGLTF({
  url,
  onLoaded,
  scale = 1,
}: { url: string; onLoaded?: (parts: any[]) => void; scale?: number }) {
  const gltf = useThree((s) => s.get(s, "gltf"));
  const scene = useGLTF(url);
  // This stub remains minimal; actual functionality lives in the main simulator.
  return <primitive object={scene.scene.clone()} />;
}
