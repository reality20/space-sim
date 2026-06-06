"use client";

import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Sparkles } from "@react-three/drei";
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
    <Canvas
      camera={{ position: [25, 18, 25], fov: 55, near: 0.5, far: 15000 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      dpr={[1, 2]}
    >
      <color attach="background" args={["#000010"]} />
      <fog attach="fog" args={["#000010", 180, 1500]} />

      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 0]} intensity={2.6} color="#fff8e7" />
      <pointLight position={[120, 50, 100]} intensity={0.5} color="#8899cc" />
      <pointLight position={[-80, -20, -60]} intensity={0.3} color="#997755" />

      <Stars radius={1200} depth={80} count={32000} factor={7} saturation={0} fade speed={1.2} />

      <Sparkles count={5000} size={3} speed={0.35} color="#aaccff" opacity={0.28} />

      <CelestialBodies
        time={time}
        timeScale={timeScale}
        simSpeed={simSpeed}
        paused={paused}
        showOrbits={showOrbits}
        selectedId={selectedBody}
        onSelect={onSelect}
      />

      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        minDistance={0.5}
        maxDistance={6000}
        autoRotate
        autoRotateSpeed={0.2}
        enablePan
      />
    </Canvas>
  );
}
