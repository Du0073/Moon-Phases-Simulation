
import React, { useState, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Simulation3D from './components/Simulation3D';
import UIOverlay from './components/UIOverlay';
import { SimulationState, MoonPhase } from './types';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [simState, setSimState] = useState<SimulationState>({
    isPaused: false,
    speedMultiplier: 1,
    time: 0
  });

  const [phaseData, setPhaseData] = useState({
    name: "New Moon",
    illumination: 0,
    isWaxing: false
  });

  const handlePhaseUpdate = useCallback((illumination: number, isWaxing: boolean) => {
    const pct = Math.round(illumination * 100);
    let name = MoonPhase.NEW_MOON;

    if (pct < 2) name = MoonPhase.NEW_MOON;
    else if (pct < 45) name = isWaxing ? MoonPhase.WAXING_CRESCENT : MoonPhase.WANING_CRESCENT;
    else if (pct < 55) name = isWaxing ? MoonPhase.FIRST_QUARTER : MoonPhase.THIRD_QUARTER;
    else if (pct < 98) name = isWaxing ? MoonPhase.WAXING_GIBBOUS : MoonPhase.WANING_GIBBOUS;
    else name = MoonPhase.FULL_MOON;

    // Use state updater to avoid potential stale closures, though useCallback helps
    setPhaseData(prev => {
      if (prev.name === name && prev.illumination === illumination) return prev;
      return { name, illumination, isWaxing };
    });
  }, []);

  const togglePause = () => setSimState(s => ({ ...s, isPaused: !s.isPaused }));
  const setSpeed = (speed: number) => setSimState(s => ({ ...s, speedMultiplier: speed }));
  const resetSimulation = () => {
    // We can force a remount or just reset properties
    window.location.reload(); 
  };

  return (
    <div className="relative w-screen h-screen bg-black select-none">
      <Suspense fallback={
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-black">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-zinc-400 font-medium animate-pulse">Initializing Celestial Mechanics...</p>
        </div>
      }>
        <Canvas shadows className="w-full h-full">
          <Simulation3D 
            isPaused={simState.isPaused} 
            speedMultiplier={simState.speedMultiplier}
            onPhaseUpdate={handlePhaseUpdate}
          />
        </Canvas>
      </Suspense>

      <UIOverlay 
        isPaused={simState.isPaused}
        speedMultiplier={simState.speedMultiplier}
        phaseName={phaseData.name}
        illumination={phaseData.illumination}
        onTogglePause={togglePause}
        onSetSpeed={setSpeed}
        onReset={resetSimulation}
      />

      {/* Hint for interaction */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 text-[10px] text-zinc-500 uppercase tracking-[0.2em] pointer-events-none opacity-50">
        Orbit: Left Click • Pan: Right Click • Zoom: Scroll
      </div>
    </div>
  );
};

export default App;
