import * as THREE from "three";
import { useMemo } from "react";
import { CelestialBodyMesh } from "./CelestialBodyMesh";
import { createOrbitCurve } from "./OrbitCurve";
import { createGalaxyDisc } from "./GalaxyVisual";
import { BODIES, positionAt } from "@/lib/astro/bodies";
import { DEG2RAD } from "@/lib/physics/units";

const primaryMass = 1.98847e30;
const AU = 1.495978707e11;

export function CelestialBodies({
  time,
  timeScale,
  simSpeed,
  paused,
  showOrbits,
  selectedId,
  onSelect,
}: {
  time: number;
  timeScale: number;
  simSpeed: number;
  paused: boolean;
  showOrbits: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const dt = useMemo(() => (paused ? 0 : timeScale * simSpeed), [paused, timeScale, simSpeed]);
  const t = time + dt;

  const items = useMemo(() => {
    return BODIES.map((body) => {
      if (body.isGalaxy) {
        return {
          id: body.id,
          name: body.name,
          pos: new THREE.Vector3(0, 0, 0),
          radius: body.galaxySize ?? 30,
          color: body.color,
          axialTilt: body.axialTilt,
          isSun: false,
          showOrbits: false,
          semiMajor: 0,
          e: 0,
          iDeg: 0,
          omegaDeg: 0,
          wDeg: 0,
          M0Deg: 0,
          n: 0,
          isGalaxy: true,
        };
      }

      const { pos } = body.a === 0
        ? { pos: { x: 0, y: 0, z: 0 } }
        : positionAt(body, t, primaryMass);

      const x = pos.x / AU;
      const y = pos.y / AU;
      const z = pos.z / AU;

      const radiusScale =
        body.id === "sun" ? 0.09 :
        body.id === "moon" ? 0.009 :
        body.id === "jupiter" ? 0.07 :
        body.id === "saturn" ? 0.06 :
        body.id === "uranus" || body.id === "neptune" ? 0.055 :
        body.id === "mercury" ? 0.022 :
        body.id === "venus" || body.id === "earth" ? 0.032 :
        body.id === "mars" ? 0.027 :
        body.id === "pluto" ? 0.015 :
        body.id === "ceres" ? 0.012 :
        body.id === "eris" ? 0.014 :
        body.id === "halley" ? 0.008 :
        0.03;

      return {
        id: body.id,
        name: body.name,
        pos: new THREE.Vector3(x, y, z),
        radius: radiusScale,
        color: body.color,
        axialTilt: body.axialTilt,
        isSun: !!body.luminosity,
        showOrbits,
        semiMajor: body.a,
        e: body.e,
        iDeg: body.i,
        omegaDeg: body.omega,
        wDeg: body.w,
        M0Deg: body.M0,
        n: body.n,
        isGalaxy: false,
      };
    });
  }, [t, showOrbits]);

  return (
    <group>
      {items.map((item) => (
        <group key={item.id} position={[item.pos.x, item.pos.y, item.pos.z]}>
          {showOrbits && item.semiMajor > 0 && !item.isGalaxy && (
            <primitive object={createOrbitCurve(item.semiMajor / AU, item.e, item.iDeg * DEG2RAD, item.omegaDeg * DEG2RAD, item.wDeg * DEG2RAD)} />
          )}
          {item.isGalaxy ? (
            <points>
              <primitive object={createGalaxyDisc(item.radius, item.color)} />
              <pointsMaterial size={0.35} vertexColors sizeAttenuation />
            </points>
          ) : (
            <CelestialBodyMesh
              radius={item.radius}
              color={item.color}
              rotationPeriod={86400}
              axialTilt={item.axialTilt}
              isSun={item.isSun}
              isGalaxy={item.isGalaxy}
            />
          )}
        </group>
      ))}
    </group>
  );
}
