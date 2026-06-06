"use client";

import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { CelestialBodies } from "./CelestialBodies";

export function SimulatorScene({
  time,
  timeScale,
  simSpeed,
  paused,
  showOrbits,
  showLabels,
  selectedBody,
  onSelect,
}: {
  time: number;
  timeScale: number;
  simSpeed: number;
  paused: boolean;
  showOrbits: boolean;
  showLabels: boolean;
  selectedBody: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <Canvas camera={{ position: [10, 10, 10], fov: 50 }}>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 0]} intensity={1.5} />
      <Stars radius={1000} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <CelestialBodies
        time={time}
        timeScale={timeScale}
        simSpeed={simSpeed}
        paused={paused}
        showOrbits={showOrbits}
        selectedId={selectedBody}
        onSelect={onSelect}
      />
      <OrbitControls enableDamping dampingFactor={0.05} minDistance={0.1} maxDistance={2000} />
    </Canvas>
  );
}
