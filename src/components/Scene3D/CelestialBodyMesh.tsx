"use client";

import * as THREE from "three";
import { useMemo } from "react";

export function CelestialBodyMesh({
  radius,
  color,
  rotationPeriod,
  axialTilt,
  isSun,
}: {
  radius: number;
  color: number;
  rotationPeriod: number;
  axialTilt: number;
  isSun: boolean;
}) {
  const material = useMemo(() => {
    if (isSun) {
      return new THREE.MeshBasicMaterial({ color, fog: false });
    }
    return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.3 });
  }, [isSun, color]);

  return <mesh material={material} rotation={[axialTilt, 0, 0]}>
    <sphereGeometry args={[radius, 64, 64]} />
  </mesh>;
}
