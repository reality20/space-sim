"use client";

import * as THREE from "three";
import { useMemo } from "react";

export function CelestialBodyMesh({
  radius,
  color,
  rotationPeriod,
  axialTilt,
  isSun,
  isGalaxy,
}: {
  radius: number;
  color: number;
  rotationPeriod: number;
  axialTilt: number;
  isSun: boolean;
  isGalaxy?: boolean;
}) {
  const material = useMemo(() => {
    if (isGalaxy) return null;
    if (isSun) return new THREE.MeshBasicMaterial({ color, fog: false });
    return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.3 });
  }, [isSun, color, isGalaxy]);

  if (isGalaxy) return null;

  return (
    <mesh material={material} rotation={[axialTilt, 0, 0]}>
      <sphereGeometry args={[radius, 64, 64]} />
    </mesh>
  );
}
