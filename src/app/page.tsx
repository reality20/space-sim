"use client";

import { useState, useCallback } from "react";
import { SimulatorScene } from "@/components/Scene3D/Scene";
import { ControlPanel, PhysicsDiagnostics } from "@/components/UI/ControlPanel";
import { createDefaultModel, evaluatePressure, computeFromParts } from "@/lib/physics/spacecraft";

export default function Home() {
  const [time, setTime] = useState(0);
  const [timeScale, setTimeScale] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [selectedBody, setSelectedBody] = useState<string | null>(null);
  const [cameraTarget, setCameraTarget] = useState({ x: 0, y: 0, z: 0 });

  const spacecraft = createDefaultModel("Operator Probe");
  const summary = computeFromParts(spacecraft.parts);

  const handleRunDiagnostics = useCallback(() => {
    const issues = evaluatePressure(spacecraft.parts, 0);
    console.log("Pressure scan", issues);
  }, [spacecraft]);

  return (
    <div className="relative w-screen h-screen bg-black">
      <SimulatorScene
        time={time}
        timeScale={timeScale}
        simSpeed={speed}
        paused={paused}
        showOrbits={showOrbits}
        showLabels={showLabels}
        selectedBody={selectedBody}
        onSelect={setSelectedBody}
      />
      <ControlPanel
        time={time}
        setTime={setTime}
        speed={speed}
        setSpeed={setSpeed}
        paused={paused}
        setPaused={setPaused}
        timeScale={timeScale}
        setTimeScale={setTimeScale}
        selectedBody={selectedBody}
        setSelectedBody={setSelectedBody}
        showOrbits={showOrbits}
        setShowOrbits={setShowOrbits}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        cameraTarget={cameraTarget}
        setCameraTarget={setCameraTarget}
      />
      <PhysicsDiagnostics spacecraft={spacecraft} onRunDiagnostics={handleRunDiagnostics} />
    </div>
  );
}
