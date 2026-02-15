
import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  FastForward, 
  Info, 
  Moon, 
  Sun, 
  Compass, 
  RotateCcw,
  Sparkles,
  Loader2
} from 'lucide-react';
import { getPhaseInsight } from '../services/geminiService';
import { MoonPhase } from '../types';

interface UIOverlayProps {
  isPaused: boolean;
  speedMultiplier: number;
  phaseName: string;
  illumination: number;
  onTogglePause: () => void;
  onSetSpeed: (speed: number) => void;
  onReset: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({
  isPaused,
  speedMultiplier,
  phaseName,
  illumination,
  onTogglePause,
  onSetSpeed,
  onReset
}) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const fetchInsight = async () => {
    setLoadingInsight(true);
    const text = await getPhaseInsight(phaseName, Math.round(illumination * 100));
    setInsight(text || null);
    setLoadingInsight(false);
  };

  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-6 z-50">
      {/* Header & Stats */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl max-w-xs">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-blue-500/20 p-2 rounded-lg">
              <Compass className="w-5 h-5 text-blue-400" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
              Celestial Explorer
            </h1>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">Current Phase</span>
              <span className="font-semibold text-zinc-100">{phaseName}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">Illumination</span>
              <span className="font-semibold text-zinc-100">{Math.round(illumination * 100)}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full transition-all duration-500" 
                style={{ width: `${illumination * 100}%` }}
              />
            </div>
          </div>

          <button 
            onClick={fetchInsight}
            disabled={loadingInsight}
            className="mt-6 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/50 py-2.5 rounded-xl transition-all font-medium text-sm shadow-lg shadow-indigo-500/20"
          >
            {loadingInsight ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Explain this phase
          </button>
        </div>

        {/* Legend */}
        <div className="hidden md:block bg-black/40 backdrop-blur-sm border border-white/10 p-4 rounded-xl text-xs space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/50 border border-red-400" />
            <span className="text-zinc-300">Earth Axial Tilt (23.4°)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-400/50 border border-yellow-300" />
            <span className="text-zinc-300">Lunar Orbital Path (5.1° inc)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-zinc-600 border border-zinc-400" />
            <span className="text-zinc-300">Ecliptic Grid</span>
          </div>
        </div>
      </div>

      {/* AI Insights Modal Overlay */}
      {insight && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto">
          <div className="bg-zinc-900 border border-white/10 p-8 rounded-3xl max-w-2xl w-full shadow-2xl relative animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setInsight(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <Pause className="w-5 h-5 rotate-45" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-indigo-500/20 p-2 rounded-lg">
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              <h2 className="text-2xl font-bold">Lunar Insights: {phaseName}</h2>
            </div>
            <div className="prose prose-invert max-h-[60vh] overflow-y-auto pr-4 text-zinc-300 leading-relaxed custom-scrollbar">
              {insight.split('\n').map((line, i) => (
                <p key={i} className="mb-3">{line}</p>
              ))}
            </div>
            <button 
              onClick={() => setInsight(null)}
              className="mt-8 w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl transition-all font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Footer Controls */}
      <div className="flex justify-center pointer-events-auto">
        <div className="bg-zinc-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex items-center gap-2 shadow-2xl">
          <button 
            onClick={onReset}
            className="p-3 hover:bg-white/10 rounded-xl transition-colors text-zinc-400 hover:text-white"
            title="Reset Simulation"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <div className="w-px h-8 bg-white/10 mx-1" />
          <button 
            onClick={onTogglePause}
            className="p-4 bg-white hover:bg-zinc-200 text-black rounded-xl transition-all transform active:scale-95 shadow-lg shadow-white/10"
          >
            {isPaused ? <Play className="w-6 h-6 fill-current" /> : <Pause className="w-6 h-6 fill-current" />}
          </button>
          <div className="w-px h-8 bg-white/10 mx-1" />
          
          {[1, 5, 20].map((speed) => (
            <button
              key={speed}
              onClick={() => onSetSpeed(speed)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                speedMultiplier === speed 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                  : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              {speed}x
            </button>
          ))}
          
          <div className="flex items-center gap-3 px-4 text-zinc-500">
            <Info className="w-4 h-4" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Orbit Velocity</span>
          </div>
        </div>
      </div>

      {/* Right Bottom Schema (Replaced with a sleek info card) */}
      <div className="fixed bottom-6 right-6 pointer-events-auto">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center gap-3 shadow-2xl">
          <div className="relative w-20 h-20 rounded-full border border-white/20 bg-black overflow-hidden">
             {/* Simple visual representation of phase */}
             <div 
              className="absolute inset-0 bg-zinc-100 transition-all duration-1000"
              style={{
                clipPath: `inset(0 ${Math.max(0, 100 - illumination * 100)}% 0 0)`
              }}
             />
             <div className="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent" />
          </div>
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Phase Visualizer</span>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
      `}</style>
    </div>
  );
};

export default UIOverlay;
