/*
Design: Retro-futuristic timer with circular display and neon orange glow
*/

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

export default function LabTimer() {
  const [time, setTime] = useState(0); // in milliseconds
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => prev + 10);
      }, 10);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    
    return {
      minutes: minutes.toString().padStart(2, "0"),
      seconds: seconds.toString().padStart(2, "0"),
      milliseconds: milliseconds.toString().padStart(2, "0"),
    };
  };

  const { minutes, seconds, milliseconds } = formatTime(time);

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
  };

  const setPreset = (ms: number) => {
    setIsRunning(false);
    setTime(ms);
  };

  return (
    <div className="space-y-6">
      {/* Timer Display */}
      <div className="flex justify-center">
        <div 
          className="w-64 h-64 rounded-full border-4 border-accent bg-black flex flex-col items-center justify-center relative scanlines"
          style={{
            boxShadow: `
              0 0 20px var(--color-neon-orange),
              0 0 40px var(--color-neon-orange),
              inset 0 0 20px rgba(0, 0, 0, 0.8)
            `
          }}
        >
          <p className="text-xs text-muted-foreground tracking-[0.3em] mb-2">ELAPSED TIME</p>
          <p 
            className="text-6xl font-bold mono-display text-accent"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              textShadow: `
                0 0 10px var(--color-neon-orange),
                0 0 20px var(--color-neon-orange),
                0 0 30px var(--color-neon-orange)
              `
            }}
          >
            {minutes}:{seconds}
          </p>
          <p 
            className="text-2xl font-bold mono-display text-primary mt-1"
            style={{
              textShadow: `
                0 0 5px var(--color-neon-cyan),
                0 0 10px var(--color-neon-cyan)
              `
            }}
          >
            .{milliseconds}
          </p>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-3 gap-3">
        <Button
          onClick={handleStartPause}
          className="bg-accent hover:bg-accent/80 text-accent-foreground font-bold py-6 flex flex-col gap-1 neon-border"
          style={{
            boxShadow: "0 0 10px var(--color-neon-orange)"
          }}
        >
          {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          <span className="text-xs tracking-wider">{isRunning ? "PAUSE" : "START"}</span>
        </Button>
        
        <Button
          onClick={handleReset}
          className="bg-secondary hover:bg-secondary/80 text-primary border-2 border-primary/50 font-bold py-6 flex flex-col gap-1"
        >
          <RotateCcw className="w-6 h-6" />
          <span className="text-xs tracking-wider">RESET</span>
        </Button>
        
        <Button
          onClick={() => setTime(0)}
          className="bg-secondary hover:bg-secondary/80 text-primary border-2 border-primary/50 font-bold py-6 flex flex-col gap-1"
        >
          <span className="text-2xl">00</span>
          <span className="text-xs tracking-wider">ZERO</span>
        </Button>
      </div>

      {/* Preset Buttons */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground tracking-widest">QUICK PRESETS</p>
        <div className="grid grid-cols-5 gap-2">
          {[
            { label: "30s", ms: 30000 },
            { label: "1m", ms: 60000 },
            { label: "2m", ms: 120000 },
            { label: "5m", ms: 300000 },
            { label: "10m", ms: 600000 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => setPreset(preset.ms)}
              className="py-3 px-2 bg-secondary/50 border border-primary/30 hover:border-primary hover:bg-accent/20 text-primary font-bold text-sm transition-all"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mini Timers Display */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground tracking-widest">TIMER STATUS</p>
        <div className="space-y-2">
          <div className="bg-card/50 border border-primary/30 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isRunning ? "bg-terminal-green animate-pulse" : "bg-muted"}`} />
              <span className="text-xs text-muted-foreground">MAIN TIMER</span>
            </div>
            <span className="mono-display text-lg font-bold text-accent">
              {minutes}:{seconds}.{milliseconds}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
