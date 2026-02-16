/*
Design: Retro-futuristic timer with multiple named timers support
Each timer can have a custom title and runs independently
Supports both stopwatch and countdown modes with audio alerts
*/

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Trash2, Plus, Volume2, VolumeX, Timer as TimerIcon, Clock } from "lucide-react";
import { toast } from "sonner";

interface Timer {
  id: string;
  name: string;
  time: number; // milliseconds
  isRunning: boolean;
  mode: "stopwatch" | "countdown";
  targetDuration: number; // milliseconds, for countdown mode
  hasCompleted: boolean; // track if countdown reached zero
}

export default function LabTimer() {
  const [timers, setTimers] = useState<Timer[]>([
    { 
      id: "1", 
      name: "Main Timer", 
      time: 0, 
      isRunning: false, 
      mode: "stopwatch",
      targetDuration: 0,
      hasCompleted: false
    }
  ]);
  const [newTimerName, setNewTimerName] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize audio context
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  // Play beep sound
  const playBeep = () => {
    if (isMuted || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = 800; // 800 Hz beep
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
  };

  // Update all running timers
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => 
        prev.map(timer => {
          if (!timer.isRunning) return timer;

          if (timer.mode === "stopwatch") {
            return { ...timer, time: timer.time + 10 };
          } else {
            // Countdown mode
            const newTime = Math.max(0, timer.time - 10);
            
            // Check if just reached zero
            if (newTime === 0 && timer.time > 0 && !timer.hasCompleted) {
              playBeep();
              toast.success(`⏰ ${timer.name} completed!`, {
                duration: 5000,
              });
              return { 
                ...timer, 
                time: 0, 
                isRunning: false,
                hasCompleted: true
              };
            }
            
            return { ...timer, time: newTime };
          }
        })
      );
    }, 10);

    return () => clearInterval(interval);
  }, [isMuted]);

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
      prev.map(timer => {
        if (timer.id !== id) return timer;
        
        // If countdown mode and time is 0, don't start
        if (timer.mode === "countdown" && timer.time === 0 && !timer.isRunning) {
          toast.error("Set a target duration first!");
          return timer;
        }
        
        return { ...timer, isRunning: !timer.isRunning, hasCompleted: false };
      })
    );
  };

  const resetTimer = (id: string) => {
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id 
          ? { 
              ...timer, 
              time: timer.mode === "countdown" ? timer.targetDuration : 0, 
              isRunning: false,
              hasCompleted: false
            } 
          : timer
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
        isRunning: false,
        mode: "stopwatch",
        targetDuration: 0,
        hasCompleted: false
      };
      setTimers(prev => [...prev, newTimer]);
      setNewTimerName("");
    }
  };

  const toggleMode = (id: string) => {
    setTimers(prev =>
      prev.map(timer => {
        if (timer.id !== id) return timer;
        
        const newMode = timer.mode === "stopwatch" ? "countdown" : "stopwatch";
        return {
          ...timer,
          mode: newMode,
          time: newMode === "countdown" ? timer.targetDuration : 0,
          isRunning: false,
          hasCompleted: false
        };
      })
    );
  };

  const setTargetDuration = (id: string, minutes: number) => {
    const ms = minutes * 60 * 1000;
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id 
          ? { ...timer, targetDuration: ms, time: ms, hasCompleted: false } 
          : timer
      )
    );
  };

  const setPreset = (id: string, ms: number) => {
    setTimers(prev =>
      prev.map(timer =>
        timer.id === id 
          ? { 
              ...timer, 
              time: ms, 
              isRunning: false,
              ...(timer.mode === "countdown" ? { targetDuration: ms } : {}),
              hasCompleted: false
            } 
          : timer
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Add New Timer */}
      <div className="border border-accent/50 bg-accent/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-accent tracking-widest">ADD NEW TIMER</p>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-accent hover:text-accent/80 transition-colors"
            title={isMuted ? "Unmute alerts" : "Mute alerts"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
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
              className={`border-2 bg-card/50 p-4 space-y-4 ${
                timer.hasCompleted 
                  ? "border-terminal-green animate-pulse" 
                  : "border-accent"
              }`}
              style={{
                boxShadow: timer.hasCompleted
                  ? "0 0 20px var(--color-terminal-green)"
                  : timer.isRunning
                  ? "0 0 15px var(--color-neon-orange)"
                  : "0 0 5px var(--color-neon-orange)"
              }}
            >
              {/* Timer Name and Mode Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-accent tracking-wider uppercase">
                    {timer.name}
                  </h3>
                  <button
                    onClick={() => toggleMode(timer.id)}
                    className="flex items-center gap-1 px-2 py-1 bg-secondary/50 border border-primary/30 hover:border-primary text-primary text-xs font-bold transition-all"
                    title={`Switch to ${timer.mode === "stopwatch" ? "countdown" : "stopwatch"} mode`}
                  >
                    {timer.mode === "stopwatch" ? (
                      <>
                        <Clock className="w-3 h-3" />
                        <span>STOPWATCH</span>
                      </>
                    ) : (
                      <>
                        <TimerIcon className="w-3 h-3" />
                        <span>COUNTDOWN</span>
                      </>
                    )}
                  </button>
                </div>
                {timers.length > 1 && (
                  <button
                    onClick={() => deleteTimer(timer.id)}
                    className="text-destructive hover:text-destructive/80 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Countdown Target Duration Input */}
              {timer.mode === "countdown" && (
                <div className="flex items-center gap-2">
                  <label className="text-xs text-muted-foreground tracking-widest">TARGET (MIN):</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={timer.targetDuration / 60000}
                    onChange={(e) => setTargetDuration(timer.id, parseFloat(e.target.value) || 0)}
                    className="w-24 bg-black border-2 border-primary/50 text-primary font-bold text-center"
                  />
                </div>
              )}

              {/* Timer Display */}
              <div className="flex justify-center">
                <div 
                  className={`w-48 h-48 rounded-full border-4 bg-black flex flex-col items-center justify-center relative scanlines ${
                    timer.hasCompleted ? "border-terminal-green" : "border-accent"
                  }`}
                  style={{
                    boxShadow: timer.hasCompleted
                      ? `
                        0 0 30px var(--color-terminal-green),
                        0 0 60px var(--color-terminal-green),
                        inset 0 0 20px rgba(0, 0, 0, 0.8)
                      `
                      : timer.isRunning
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
                    className={`text-5xl font-bold mono-display ${
                      timer.hasCompleted ? "text-terminal-green" : "text-accent"
                    }`}
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      textShadow: timer.hasCompleted
                        ? `
                          0 0 10px var(--color-terminal-green),
                          0 0 20px var(--color-terminal-green),
                          0 0 30px var(--color-terminal-green)
                        `
                        : `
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

                  {timer.hasCompleted && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-xs text-terminal-green font-bold tracking-widest animate-pulse">
                        COMPLETE
                      </p>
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
                    prev.map(t => t.id === timer.id ? { ...t, time: 0, isRunning: false, hasCompleted: false } : t)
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
            <span className="mx-2">|</span>
            <span className="text-accent font-bold mono-display">
              {timers.filter(t => t.hasCompleted).length}
            </span>
            <span className="text-xs text-muted-foreground">COMPLETED</span>
          </div>
        </div>
      )}
    </div>
  );
}
