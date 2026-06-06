import * as THREE from "three";
import { useMemo } from "react";
import { CelestialBodyMesh } from "./CelestialBodyMesh";
import { createOrbitCurve } from "./OrbitCurve";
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
      const { pos } = body.a === 0
        ? { pos: { x: 0, y: 0, z: 0 } }
        : positionAt(body, t, primaryMass);

      const x = (pos.x ?? 0) / AU;
      const y = (pos.y ?? 0) / AU;
      const z = (pos.z ?? 0) / AU;

      const radiusScale =
        body.id === "sun" ? 0.08 :
        body.id === "moon" ? 0.008 :
        body.id === "jupiter" ? 0.06 :
        body.id === "saturn" ? 0.05 :
        body.id === "mercury" ? 0.02 :
        body.id === "venus" ? 0.03 :
        body.id === "earth" ? 0.03 :
        body.id === "mars" ? 0.025 :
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
      };
    });
  }, [t, showOrbits]);

  return (
    <group>
      {items.map((item) => (
        <group key={item.id} position={[item.pos.x, item.pos.y, item.pos.z]}>
          {showOrbits && item.semiMajor > 0 && (
            <primitive object={createOrbitCurve(item.semiMajor / AU, item.e, item.iDeg * DEG2RAD, item.omegaDeg * DEG2RAD, item.wDeg * DEG2RAD)} />
          )}
          <CelestialBodyMesh
            radius={item.radius}
            color={item.color}
            rotationPeriod={86400}
            axialTilt={item.axialTilt}
            isSun={item.isSun}
          />
        </group>
      ))}
    </group>
  );
}
