/*
Design: Retro-futuristic timer with multiple named timers support
Each timer can have a custom title and runs independently
*/

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Trash2, Plus } from "lucide-react";

interface Timer {
  id: string;
  name: string;
  time: number; // milliseconds
  isRunning: boolean;
}

export default function LabTimer() {
  const [timers, setTimers] = useState<Timer[]>([
    { id: "1", name: "Main Timer", time: 0, isRunning: false }
  ]);
  const [newTimerName, setNewTimerName] = useState("");

  // Update all running timers
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => 
        prev.map(timer => 
          timer.isRunning 
            ? { ...timer, time: timer.time + 10 }
            : timer
        )
      );
    }, 10);

    return () => clearInterval(interval);
  }, []);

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

  const toggleTimer = (id: string) => {
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id ? { ...timer, isRunning: !timer.isRunning } : timer
      )
    );
  };

  const resetTimer = (id: string) => {
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id ? { ...timer, time: 0, isRunning: false } : timer
      )
    );
  };

  const deleteTimer = (id: string) => {
    setTimers(prev => prev.filter(timer => timer.id !== id));
  };

  const addTimer = () => {
    if (newTimerName.trim()) {
      const newTimer: Timer = {
        id: Date.now().toString(),
        name: newTimerName.trim(),
        time: 0,
        isRunning: false
      };
      setTimers(prev => [...prev, newTimer]);
      setNewTimerName("");
    }
  };

  const setPreset = (id: string, ms: number) => {
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id ? { ...timer, time: ms, isRunning: false } : timer
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Add New Timer */}
      <div className="border border-accent/50 bg-accent/10 p-4 space-y-3">
        <p className="text-xs text-accent tracking-widest">ADD NEW TIMER</p>
        <div className="flex gap-2">
          <Input
            value={newTimerName}
            onChange={(e) => setNewTimerName(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && addTimer()}
            placeholder="Timer name..."
            className="flex-1 bg-black border-2 border-accent/50 text-accent font-bold"
          />
          <Button
            onClick={addTimer}
            className="bg-accent hover:bg-accent/80 text-accent-foreground px-6"
            style={{ boxShadow: "0 0 10px var(--color-neon-orange)" }}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Timer List */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {timers.map((timer) => {
          const { minutes, seconds, milliseconds } = formatTime(timer.time);
          
          return (
            <div
              key={timer.id}
              className="border-2 border-accent bg-card/50 p-4 space-y-4"
              style={{
                boxShadow: timer.isRunning
                  ? "0 0 15px var(--color-neon-orange)"
                  : "0 0 5px var(--color-neon-orange)"
              }}
            >
              {/* Timer Name */}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-accent tracking-wider uppercase">
                  {timer.name}
                </h3>
                {timers.length > 1 && (
                  <button
                    onClick={() => deleteTimer(timer.id)}
                    className="text-destructive hover:text-destructive/80 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Timer Display */}
              <div className="flex justify-center">
                <div 
                  className="w-48 h-48 rounded-full border-4 border-accent bg-black flex flex-col items-center justify-center relative scanlines"
                  style={{
                    boxShadow: timer.isRunning
                      ? `
                        0 0 30px var(--color-neon-orange),
                        0 0 60px var(--color-neon-orange),
                        inset 0 0 20px rgba(0, 0, 0, 0.8)
                      `
                      : `
                        0 0 15px var(--color-neon-orange),
                        inset 0 0 20px rgba(0, 0, 0, 0.8)
                      `
                  }}
                >
                  <p 
                    className="text-5xl font-bold mono-display text-accent"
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
                    className="text-xl font-bold mono-display text-primary mt-1"
                    style={{
                      textShadow: `
                        0 0 5px var(--color-neon-cyan),
                        0 0 10px var(--color-neon-cyan)
                      `
                    }}
                  >
                    .{milliseconds}
                  </p>
                  
                  {timer.isRunning && (
                    <div className="absolute top-2 right-2">
                      <div className="w-3 h-3 rounded-full bg-terminal-green animate-pulse"
                        style={{
                          boxShadow: "0 0 10px var(--color-terminal-green)"
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => toggleTimer(timer.id)}
                  className="bg-accent hover:bg-accent/80 text-accent-foreground font-bold py-4 flex flex-col gap-1"
                  style={{
                    boxShadow: timer.isRunning ? "0 0 15px var(--color-neon-orange)" : "0 0 5px var(--color-neon-orange)"
                  }}
                >
                  {timer.isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  <span className="text-xs tracking-wider">{timer.isRunning ? "PAUSE" : "START"}</span>
                </Button>
                
                <Button
                  onClick={() => resetTimer(timer.id)}
                  className="bg-secondary hover:bg-secondary/80 text-primary border-2 border-primary/50 font-bold py-4 flex flex-col gap-1"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span className="text-xs tracking-wider">RESET</span>
                </Button>
                
                <Button
                  onClick={() => setTimers(prev =>
                    prev.map(t => t.id === timer.id ? { ...t, time: 0, isRunning: false } : t)
                  )}
                  className="bg-secondary hover:bg-secondary/80 text-primary border-2 border-primary/50 font-bold py-4 flex flex-col gap-1"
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
                      onClick={() => setPreset(timer.id, preset.ms)}
                      className="py-2 px-2 bg-secondary/50 border border-primary/30 hover:border-primary hover:bg-accent/20 text-primary font-bold text-xs transition-all"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      {timers.length > 1 && (
        <div className="border border-primary/30 bg-card/50 p-3">
          <p className="text-xs text-muted-foreground tracking-widest mb-2">ACTIVE TIMERS</p>
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold mono-display">{timers.length}</span>
            <span className="text-xs text-muted-foreground">TOTAL</span>
            <span className="mx-2">|</span>
            <span className="text-terminal-green font-bold mono-display">
              {timers.filter(t => t.isRunning).length}
            </span>
            <span className="text-xs text-muted-foreground">RUNNING</span>
          </div>
        </div>
      )}
    </div>
  );
}
